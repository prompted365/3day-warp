/**
 * Webhook handler factories and utilities
 */

import { WebhookEvent, WebhookEventType } from '../models';

export type WebhookHandler = (event: WebhookEvent) => Promise<void>;

/**
 * Create a typed webhook handler
 */
export function createHandler<T = any>(
  handler: (payload: T, event: WebhookEvent) => Promise<void>
): WebhookHandler {
  return async (event: WebhookEvent) => {
    await handler(event.payload as T, event);
  };
}

/**
 * Create a batch handler that accumulates events
 */
export function createBatchHandler<T = any>(
  handler: (payloads: T[], events: WebhookEvent[]) => Promise<void>,
  options: {
    batchSize?: number;
    flushInterval?: number;
  } = {}
): WebhookHandler {
  const batch: WebhookEvent[] = [];
  let flushTimer: NodeJS.Timeout | null = null;
  
  const flush = async () => {
    if (batch.length === 0) return;
    
    const events = [...batch];
    batch.length = 0;
    
    const payloads = events.map(e => e.payload as T);
    await handler(payloads, events);
  };
  
  const scheduleFlush = () => {
    if (flushTimer) clearTimeout(flushTimer);
    if (options.flushInterval) {
      flushTimer = setTimeout(flush, options.flushInterval);
    }
  };
  
  return async (event: WebhookEvent) => {
    batch.push(event);
    scheduleFlush();
    
    if (options.batchSize && batch.length >= options.batchSize) {
      await flush();
    }
  };
}

/**
 * Create a filtered handler
 */
export function createFilteredHandler(
  handler: WebhookHandler,
  filter: (event: WebhookEvent) => boolean
): WebhookHandler {
  return async (event: WebhookEvent) => {
    if (filter(event)) {
      await handler(event);
    }
  };
}

/**
 * Create a handler with retry logic
 */
export function createRetryHandler(
  handler: WebhookHandler,
  options: {
    maxRetries?: number;
    retryDelay?: number;
    shouldRetry?: (error: Error) => boolean;
  } = {}
): WebhookHandler {
  const maxRetries = options.maxRetries || 3;
  const retryDelay = options.retryDelay || 1000;
  const shouldRetry = options.shouldRetry || (() => true);
  
  return async (event: WebhookEvent) => {
    let lastError: Error | null = null;
    
    for (let attempt = 0; attempt <= maxRetries; attempt++) {
      try {
        await handler(event);
        return;
      } catch (error) {
        lastError = error as Error;
        
        if (attempt < maxRetries && shouldRetry(lastError)) {
          await new Promise(resolve => setTimeout(resolve, retryDelay * (attempt + 1)));
        } else {
          break;
        }
      }
    }
    
    if (lastError) {
      throw lastError;
    }
  };
}

/**
 * Create a handler with timeout
 */
export function createTimeoutHandler(
  handler: WebhookHandler,
  timeout: number
): WebhookHandler {
  return async (event: WebhookEvent) => {
    const timeoutPromise = new Promise<never>((_, reject) => {
      setTimeout(() => reject(new Error(`Handler timeout after ${timeout}ms`)), timeout);
    });
    
    await Promise.race([handler(event), timeoutPromise]);
  };
}

/**
 * Compose multiple handlers
 */
export function composeHandlers(...handlers: WebhookHandler[]): WebhookHandler {
  return async (event: WebhookEvent) => {
    for (const handler of handlers) {
      await handler(event);
    }
  };
}

/**
 * Create parallel handlers
 */
export function parallelHandlers(...handlers: WebhookHandler[]): WebhookHandler {
  return async (event: WebhookEvent) => {
    await Promise.all(handlers.map(handler => handler(event)));
  };
}

/**
 * Common webhook handlers
 */
export const CommonHandlers = {
  /**
   * Log webhook events
   */
  logger: (logger: any): WebhookHandler => {
    return createHandler(async (payload, event) => {
      logger.info('Webhook received', {
        eventType: event.eventType,
        locationId: event.locationId,
        timestamp: event.timestamp
      });
    });
  },

  /**
   * Store webhook events
   */
  store: (storage: any): WebhookHandler => {
    return createHandler(async (payload, event) => {
      await storage.save({
        ...event,
        receivedAt: new Date().toISOString()
      });
    });
  },

  /**
   * Forward webhook to another URL
   */
  forward: (url: string, headers?: Record<string, string>): WebhookHandler => {
    return createHandler(async (payload, event) => {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...headers
        },
        body: JSON.stringify(event)
      });
      
      if (!response.ok) {
        throw new Error(`Forward failed: ${response.status} ${response.statusText}`);
      }
    });
  },

  /**
   * Transform and forward
   */
  transformAndForward: <T = any>(
    transformer: (event: WebhookEvent) => T,
    url: string
  ): WebhookHandler => {
    return createHandler(async (payload, event) => {
      const transformed = transformer(event);
      
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(transformed)
      });
      
      if (!response.ok) {
        throw new Error(`Forward failed: ${response.status} ${response.statusText}`);
      }
    });
  }
};

/**
 * Event-specific handler factories
 */
export const EventHandlers = {
  /**
   * Contact created handler
   */
  onContactCreated: (handler: (contact: any) => Promise<void>): WebhookHandler => {
    return createFilteredHandler(
      createHandler(handler),
      event => event.eventType === 'contact.created'
    );
  },

  /**
   * Opportunity stage changed handler
   */
  onOpportunityStageChanged: (
    handler: (opportunity: any, previousStage: string, newStage: string) => Promise<void>
  ): WebhookHandler => {
    return createFilteredHandler(
      createHandler(async (payload: any) => {
        await handler(payload.opportunity, payload.previousStage, payload.newStage);
      }),
      event => event.eventType === 'opportunity.stage.changed'
    );
  },

  /**
   * Form submitted handler
   */
  onFormSubmitted: (
    handler: (submission: any, formId: string, contactId?: string) => Promise<void>
  ): WebhookHandler => {
    return createFilteredHandler(
      createHandler(async (payload: any) => {
        await handler(payload.submission, payload.formId, payload.contactId);
      }),
      event => event.eventType === 'form.submitted'
    );
  },

  /**
   * Appointment cancelled handler
   */
  onAppointmentCancelled: (
    handler: (appointment: any, reason?: string) => Promise<void>
  ): WebhookHandler => {
    return createFilteredHandler(
      createHandler(async (payload: any) => {
        await handler(payload.appointment, payload.reason);
      }),
      event => event.eventType === 'appointment.cancelled'
    );
  }
};