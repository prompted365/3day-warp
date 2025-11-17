/**
 * Webhook models for GHL API v2
 */

export interface WebhookEvent {
  eventType: WebhookEventType;
  locationId: string;
  timestamp: string;
  payload: any;
  webhookId?: string;
  attemptNumber?: number;
}

export interface WebhookPayload<T = any> {
  type: WebhookEventType;
  locationId: string;
  id: string;
  data: T;
  timestamp: string;
}

export type WebhookEventType = 
  // Contact events
  | 'contact.created'
  | 'contact.updated' 
  | 'contact.deleted'
  | 'contact.tag.added'
  | 'contact.tag.removed'
  // Opportunity events
  | 'opportunity.created'
  | 'opportunity.updated'
  | 'opportunity.deleted'
  | 'opportunity.stage.changed'
  | 'opportunity.status.changed'
  // Appointment events
  | 'appointment.created'
  | 'appointment.updated'
  | 'appointment.cancelled'
  | 'appointment.confirmed'
  | 'appointment.rescheduled'
  // Task events
  | 'task.created'
  | 'task.completed'
  | 'task.deleted'
  // Note events
  | 'note.created'
  | 'note.updated'
  | 'note.deleted'
  // Conversation events
  | 'conversation.started'
  | 'conversation.message.received'
  | 'conversation.message.sent'
  | 'conversation.unread'
  | 'conversation.closed'
  // Form events
  | 'form.submitted'
  // Pipeline events
  | 'pipeline.created'
  | 'pipeline.updated'
  | 'pipeline.deleted';

export interface WebhookSubscription {
  id: string;
  url: string;
  events: WebhookEventType[];
  secret?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface WebhookSignature {
  timestamp: string;
  signature: string;
}

export interface WebhookRouterConfig {
  routes: WebhookRoute[];
  defaultHandler?: (event: WebhookEvent) => Promise<void>;
  errorHandler?: (error: Error, event: WebhookEvent) => Promise<void>;
}

export interface WebhookRoute {
  eventType: WebhookEventType | WebhookEventType[];
  handler: (event: WebhookEvent) => Promise<void>;
  filter?: (event: WebhookEvent) => boolean;
}

export interface WebhookDeliveryAttempt {
  id: string;
  webhookEventId: string;
  attemptNumber: number;
  status: 'pending' | 'success' | 'failed';
  statusCode?: number;
  response?: string;
  error?: string;
  attemptedAt: string;
}

export interface WebhookQueueItem {
  id: string;
  event: WebhookEvent;
  priority: number;
  retryCount: number;
  maxRetries: number;
  nextRetryAt?: string;
  createdAt: string;
}