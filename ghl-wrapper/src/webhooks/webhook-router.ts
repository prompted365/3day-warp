/**
 * Webhook Router for GHL API v2
 * Handles single webhook URL limitation by routing events to appropriate handlers
 */

import { EventEmitter } from 'events';
import crypto from 'crypto';
import {
  WebhookEvent,
  WebhookEventType,
  WebhookRoute,
  WebhookRouterConfig,
  WebhookSignature,
  WebhookQueueItem
} from '../models';

export class WebhookRouter extends EventEmitter {
  private routes: Map<WebhookEventType, WebhookRoute[]> = new Map();
  private globalFilters: Array<(event: WebhookEvent) => boolean> = [];
  private queue: WebhookQueueItem[] = [];
  private processing: boolean = false;
  private defaultHandler?: (event: WebhookEvent) => Promise<void>;
  private errorHandler?: (error: Error, event: WebhookEvent) => Promise<void>;
  private secret?: string;

  constructor(config?: WebhookRouterConfig) {
    super();
    
    if (config) {
      this.defaultHandler = config.defaultHandler;
      this.errorHandler = config.errorHandler;
      
      if (config.routes) {
        config.routes.forEach(route => this.addRoute(route));
      }
    }
  }

  /**
   * Set webhook secret for signature verification
   */
  setSecret(secret: string): void {
    this.secret = secret;
  }

  /**
   * Add a route for handling specific event types
   */
  addRoute(route: WebhookRoute): void {
    const eventTypes = Array.isArray(route.eventType) ? route.eventType : [route.eventType];
    
    eventTypes.forEach(eventType => {
      const routes = this.routes.get(eventType) || [];
      routes.push(route);
      this.routes.set(eventType, routes);
    });
    
    this.emit('route:added', route);
  }

  /**
   * Remove routes for a specific event type
   */
  removeRoute(eventType: WebhookEventType): void {
    this.routes.delete(eventType);
    this.emit('route:removed', eventType);
  }

  /**
   * Add a global filter that applies to all routes
   */
  addGlobalFilter(filter: (event: WebhookEvent) => boolean): void {
    this.globalFilters.push(filter);
  }

  /**
   * Process incoming webhook request
   */
  async processWebhook(
    body: any,
    headers: Record<string, string>
  ): Promise<{ success: boolean; processed: number; errors: Error[] }> {
    const errors: Error[] = [];
    let processed = 0;

    try {
      // Verify signature if secret is set
      if (this.secret && !this.verifySignature(body, headers)) {
        throw new Error('Invalid webhook signature');
      }

      // Parse the webhook event
      const event = this.parseWebhookEvent(body);
      
      // Add to queue
      const queueItem: WebhookQueueItem = {
        id: crypto.randomUUID(),
        event,
        priority: this.getEventPriority(event.eventType),
        retryCount: 0,
        maxRetries: 3,
        createdAt: new Date().toISOString()
      };
      
      this.queue.push(queueItem);
      this.queue.sort((a, b) => b.priority - a.priority);
      
      // Process queue
      await this.processQueue();
      processed++;
      
    } catch (error) {
      errors.push(error as Error);
      this.emit('webhook:error', error);
    }

    return { success: errors.length === 0, processed, errors };
  }

  /**
   * Process queued webhook events
   */
  private async processQueue(): Promise<void> {
    if (this.processing || this.queue.length === 0) {
      return;
    }

    this.processing = true;
    
    while (this.queue.length > 0) {
      const item = this.queue.shift();
      if (!item) continue;
      
      try {
        await this.routeEvent(item.event);
        this.emit('event:processed', item);
      } catch (error) {
        item.retryCount++;
        
        if (item.retryCount < item.maxRetries) {
          // Requeue for retry with exponential backoff
          item.nextRetryAt = new Date(Date.now() + Math.pow(2, item.retryCount) * 1000).toISOString();
          this.queue.push(item);
          this.emit('event:retry', item);
        } else {
          this.emit('event:failed', { item, error });
          
          if (this.errorHandler) {
            await this.errorHandler(error as Error, item.event);
          }
        }
      }
    }
    
    this.processing = false;
  }

  /**
   * Route event to appropriate handlers
   */
  private async routeEvent(event: WebhookEvent): Promise<void> {
    // Apply global filters
    for (const filter of this.globalFilters) {
      if (!filter(event)) {
        this.emit('event:filtered', event);
        return;
      }
    }

    // Get routes for this event type
    const routes = this.routes.get(event.eventType) || [];
    let handled = false;

    // Process each matching route
    for (const route of routes) {
      // Apply route-specific filter if present
      if (route.filter && !route.filter(event)) {
        continue;
      }

      try {
        await route.handler(event);
        handled = true;
        this.emit('event:handled', { event, route });
      } catch (error) {
        this.emit('handler:error', { event, route, error });
        throw error;
      }
    }

    // Use default handler if no routes matched
    if (!handled && this.defaultHandler) {
      await this.defaultHandler(event);
      this.emit('event:default', event);
    } else if (!handled) {
      this.emit('event:unhandled', event);
    }
  }

  /**
   * Parse webhook event from request body
   */
  private parseWebhookEvent(body: any): WebhookEvent {
    // Handle different webhook payload formats
    if (body.type && body.locationId && body.id) {
      // Standard webhook format
      return {
        eventType: body.type as WebhookEventType,
        locationId: body.locationId,
        timestamp: body.timestamp || new Date().toISOString(),
        payload: body.data || body,
        webhookId: body.webhookId
      };
    }
    
    // Legacy format
    if (body.eventType && body.locationId) {
      return {
        eventType: body.eventType as WebhookEventType,
        locationId: body.locationId,
        timestamp: body.timestamp || new Date().toISOString(),
        payload: body.payload || body
      };
    }

    throw new Error('Invalid webhook payload format');
  }

  /**
   * Verify webhook signature
   */
  private verifySignature(body: any, headers: Record<string, string>): boolean {
    if (!this.secret) return true;

    const signature = headers['x-ghl-signature'] || headers['X-Ghl-Signature'];
    const timestamp = headers['x-ghl-timestamp'] || headers['X-Ghl-Timestamp'];

    if (!signature || !timestamp) {
      return false;
    }

    // Check timestamp to prevent replay attacks (5 minute window)
    const currentTime = Math.floor(Date.now() / 1000);
    const webhookTime = parseInt(timestamp, 10);
    if (Math.abs(currentTime - webhookTime) > 300) {
      return false;
    }

    // Verify signature
    const payload = JSON.stringify(body);
    const expectedSignature = crypto
      .createHmac('sha256', this.secret)
      .update(`${timestamp}.${payload}`)
      .digest('hex');

    return crypto.timingSafeEqual(
      Buffer.from(signature),
      Buffer.from(expectedSignature)
    );
  }

  /**
   * Get priority for event type (higher number = higher priority)
   */
  private getEventPriority(eventType: WebhookEventType): number {
    const priorities: Record<string, number> = {
      // High priority events
      'appointment.created': 10,
      'appointment.cancelled': 10,
      'opportunity.stage.changed': 9,
      'contact.created': 8,
      
      // Medium priority events
      'conversation.message.received': 5,
      'form.submitted': 5,
      'task.created': 4,
      
      // Low priority events
      'contact.tag.added': 2,
      'note.created': 2,
      'contact.updated': 1
    };

    return priorities[eventType] || 3;
  }

  /**
   * Get router statistics
   */
  getStats(): {
    routes: number;
    queueSize: number;
    processing: boolean;
    filters: number;
  } {
    return {
      routes: Array.from(this.routes.values()).reduce((sum, routes) => sum + routes.length, 0),
      queueSize: this.queue.length,
      processing: this.processing,
      filters: this.globalFilters.length
    };
  }

  /**
   * Create an Express middleware for webhook handling
   */
  middleware(path: string = '/webhook') {
    const express = require('express');
    const router = express.Router();

    router.post(path, express.json(), async (req: any, res: any) => {
      try {
        const result = await this.processWebhook(req.body, req.headers);
        
        if (result.success) {
          res.status(200).json({ success: true, processed: result.processed });
        } else {
          res.status(400).json({ 
            success: false, 
            errors: result.errors.map(e => e.message) 
          });
        }
      } catch (error) {
        res.status(500).json({ 
          success: false, 
          error: (error as Error).message 
        });
      }
    });

    return router;
  }

  /**
   * Clear all routes and filters
   */
  clear(): void {
    this.routes.clear();
    this.globalFilters = [];
    this.queue = [];
    this.removeAllListeners();
  }
}