/**
 * Conversation models for GHL API v2
 */

import { Timestamps, ResourceIdentifier } from './common.models';

export interface Conversation extends ResourceIdentifier, Timestamps {
  contactId: string;
  type: ConversationType;
  status: ConversationStatus;
  assignedTo?: string;
  lastMessageTime?: string;
  lastMessageBody?: string;
  lastMessageType?: MessageType;
  unreadCount?: number;
  starred?: boolean;
  tags?: string[];
  source?: string;
}

export interface Message extends ResourceIdentifier, Timestamps {
  conversationId: string;
  contactId: string;
  body: string;
  type: MessageType;
  direction: MessageDirection;
  status: MessageStatus;
  source?: string;
  userId?: string;
  attachments?: Attachment[];
  metadata?: Record<string, any>;
}

export interface CreateMessageRequest {
  conversationId: string;
  type: MessageType;
  body: string;
  attachments?: Attachment[];
  metadata?: Record<string, any>;
}

export interface ConversationSearchParams {
  contactId?: string;
  assignedTo?: string;
  status?: ConversationStatus;
  starred?: boolean;
  unread?: boolean;
  tag?: string;
  createdAfter?: string;
  createdBefore?: string;
  limit?: number;
  offset?: number;
}

export type ConversationType = 'sms' | 'email' | 'call' | 'fb' | 'gmb' | 'instagram' | 'whatsapp' | 'live_chat';

export type ConversationStatus = 'open' | 'closed' | 'pending' | 'snoozed';

export type MessageType = 'sms' | 'email' | 'call' | 'fb' | 'gmb' | 'instagram' | 'whatsapp' | 'internal_note' | 'live_chat';

export type MessageDirection = 'inbound' | 'outbound';

export type MessageStatus = 'pending' | 'sent' | 'delivered' | 'read' | 'failed';

export interface Attachment {
  id?: string;
  url: string;
  filename: string;
  contentType: string;
  size?: number;
}

export interface ConversationProvider {
  type: ConversationType;
  enabled: boolean;
  settings?: Record<string, any>;
}

export interface ConversationTemplate {
  id: string;
  name: string;
  type: MessageType;
  body: string;
  subject?: string;
  attachments?: Attachment[];
  tags?: string[];
}