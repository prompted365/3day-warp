/**
 * Conversation Service for GHL API v2
 * Implements all conversation and messaging operations
 */

import { APIClient } from '../api';
import {
  Conversation,
  Message,
  CreateMessageRequest,
  ConversationSearchParams,
  ConversationStatus,
  MessageType,
  ConversationProvider,
  ConversationTemplate,
  PaginatedResponse,
  Attachment
} from '../models';

export class ConversationService {
  constructor(private apiClient: APIClient) {}

  /**
   * Search conversations
   */
  async search(params: ConversationSearchParams): Promise<PaginatedResponse<Conversation>> {
    const endpoint = '/v2/conversations';
    return await this.apiClient.get<PaginatedResponse<Conversation>>(endpoint, params);
  }

  /**
   * Get conversation by ID
   */
  async getById(conversationId: string): Promise<Conversation> {
    const endpoint = `/v2/conversations/${conversationId}`;
    return await this.apiClient.get<Conversation>(endpoint);
  }

  /**
   * Get conversation by contact
   */
  async getByContact(
    contactId: string,
    type?: MessageType
  ): Promise<PaginatedResponse<Conversation>> {
    const params: ConversationSearchParams = { contactId };
    if (type) {
      // Filter by type if needed
    }
    return await this.search(params);
  }

  /**
   * Create or get conversation
   */
  async createOrGet(
    contactId: string,
    type: MessageType
  ): Promise<Conversation> {
    // First, try to find existing conversation
    const existing = await this.getByContact(contactId, type);
    if (existing.data.length > 0) {
      return existing.data[0];
    }
    
    // Create new conversation
    const endpoint = '/v2/conversations';
    return await this.apiClient.post<Conversation>(endpoint, {
      contactId,
      type
    });
  }

  /**
   * Update conversation status
   */
  async updateStatus(
    conversationId: string,
    status: ConversationStatus
  ): Promise<Conversation> {
    const endpoint = `/v2/conversations/${conversationId}`;
    return await this.apiClient.put<Conversation>(endpoint, { status });
  }

  /**
   * Close conversation
   */
  async close(conversationId: string): Promise<Conversation> {
    return await this.updateStatus(conversationId, 'closed');
  }

  /**
   * Reopen conversation
   */
  async reopen(conversationId: string): Promise<Conversation> {
    return await this.updateStatus(conversationId, 'open');
  }

  /**
   * Snooze conversation
   */
  async snooze(conversationId: string, until: string): Promise<Conversation> {
    const endpoint = `/v2/conversations/${conversationId}/snooze`;
    return await this.apiClient.post<Conversation>(endpoint, { until });
  }

  /**
   * Assign conversation to user
   */
  async assign(conversationId: string, userId: string): Promise<Conversation> {
    const endpoint = `/v2/conversations/${conversationId}`;
    return await this.apiClient.put<Conversation>(endpoint, { assignedTo: userId });
  }

  /**
   * Unassign conversation
   */
  async unassign(conversationId: string): Promise<Conversation> {
    const endpoint = `/v2/conversations/${conversationId}`;
    return await this.apiClient.put<Conversation>(endpoint, { assignedTo: null });
  }

  /**
   * Star/unstar conversation
   */
  async toggleStar(conversationId: string, starred: boolean): Promise<Conversation> {
    const endpoint = `/v2/conversations/${conversationId}`;
    return await this.apiClient.put<Conversation>(endpoint, { starred });
  }

  /**
   * Get conversation messages
   */
  async getMessages(
    conversationId: string,
    params?: { limit?: number; offset?: number }
  ): Promise<PaginatedResponse<Message>> {
    const endpoint = `/v2/conversations/${conversationId}/messages`;
    return await this.apiClient.get<PaginatedResponse<Message>>(endpoint, params);
  }

  /**
   * Send a message
   */
  async sendMessage(
    conversationId: string,
    data: CreateMessageRequest
  ): Promise<Message> {
    const endpoint = `/v2/conversations/${conversationId}/messages`;
    return await this.apiClient.post<Message>(endpoint, data);
  }

  /**
   * Send SMS message
   */
  async sendSMS(
    conversationId: string,
    body: string,
    attachments?: Attachment[]
  ): Promise<Message> {
    return await this.sendMessage(conversationId, {
      conversationId,
      type: 'sms',
      body,
      attachments
    });
  }

  /**
   * Send email message
   */
  async sendEmail(
    conversationId: string,
    body: string,
    subject?: string,
    attachments?: Attachment[]
  ): Promise<Message> {
    return await this.sendMessage(conversationId, {
      conversationId,
      type: 'email',
      body,
      attachments,
      metadata: subject ? { subject } : undefined
    });
  }

  /**
   * Add internal note
   */
  async addInternalNote(conversationId: string, note: string): Promise<Message> {
    return await this.sendMessage(conversationId, {
      conversationId,
      type: 'internal_note',
      body: note
    });
  }

  /**
   * Mark conversation as read
   */
  async markAsRead(conversationId: string): Promise<void> {
    const endpoint = `/v2/conversations/${conversationId}/read`;
    await this.apiClient.post(endpoint);
  }

  /**
   * Mark conversation as unread
   */
  async markAsUnread(conversationId: string): Promise<void> {
    const endpoint = `/v2/conversations/${conversationId}/unread`;
    await this.apiClient.post(endpoint);
  }

  /**
   * Add tags to conversation
   */
  async addTags(conversationId: string, tags: string[]): Promise<void> {
    const endpoint = `/v2/conversations/${conversationId}/tags`;
    await this.apiClient.post(endpoint, { tags });
  }

  /**
   * Remove tags from conversation
   */
  async removeTags(conversationId: string, tags: string[]): Promise<void> {
    const endpoint = `/v2/conversations/${conversationId}/tags`;
    await this.apiClient.delete(endpoint, { data: { tags } });
  }

  /**
   * Get conversation templates
   */
  async getTemplates(type?: MessageType): Promise<ConversationTemplate[]> {
    const endpoint = '/v2/conversations/templates';
    const params = type ? { type } : undefined;
    return await this.apiClient.get<ConversationTemplate[]>(endpoint, params);
  }

  /**
   * Send template message
   */
  async sendTemplate(
    conversationId: string,
    templateId: string,
    variables?: Record<string, string>
  ): Promise<Message> {
    const endpoint = `/v2/conversations/${conversationId}/template`;
    return await this.apiClient.post<Message>(endpoint, {
      templateId,
      variables
    });
  }

  /**
   * Get conversation providers
   */
  async getProviders(): Promise<ConversationProvider[]> {
    const endpoint = '/v2/conversations/providers';
    return await this.apiClient.get<ConversationProvider[]>(endpoint);
  }

  /**
   * Get unread count
   */
  async getUnreadCount(params?: {
    assignedTo?: string;
    tag?: string;
  }): Promise<number> {
    const endpoint = '/v2/conversations/unread-count';
    const result = await this.apiClient.get<{ count: number }>(endpoint, params);
    return result.count;
  }

  /**
   * Upload attachment
   */
  async uploadAttachment(
    file: Buffer | Blob,
    filename: string,
    contentType: string
  ): Promise<Attachment> {
    const endpoint = '/v2/conversations/attachments';
    const formData = new FormData();
    formData.append('file', file as any, filename);
    
    return await this.apiClient.post<Attachment>(endpoint, formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
  }

  /**
   * Get conversation statistics
   */
  async getStats(params: {
    startDate: string;
    endDate: string;
    assignedTo?: string;
  }): Promise<{
    total: number;
    byType: Record<MessageType, number>;
    byStatus: Record<ConversationStatus, number>;
    avgResponseTime: number;
    unreadCount: number;
  }> {
    const conversations = await this.search({
      createdAfter: params.startDate,
      createdBefore: params.endDate,
      assignedTo: params.assignedTo,
      limit: 1000
    });
    
    const byType: Record<string, number> = {};
    const byStatus: Record<string, number> = {};
    let unreadCount = 0;
    
    conversations.data.forEach(conv => {
      byType[conv.type] = (byType[conv.type] || 0) + 1;
      byStatus[conv.status] = (byStatus[conv.status] || 0) + 1;
      unreadCount += conv.unreadCount || 0;
    });
    
    return {
      total: conversations.meta.total,
      byType: byType as Record<MessageType, number>,
      byStatus: byStatus as Record<ConversationStatus, number>,
      avgResponseTime: 0, // Would need more data to calculate
      unreadCount
    };
  }

  /**
   * Build MCP resource URI
   */
  buildResourceUri(conversationId?: string): string {
    const locationId = this.apiClient['locationId'];
    if (conversationId) {
      return `conversation://${locationId}/${conversationId}`;
    }
    return `conversations://${locationId}`;
  }
}