/**
 * Contact Service for GHL API v2
 * Implements all contact-related operations
 */

import { APIClient } from '../api';
import {
  Contact,
  CreateContactRequest,
  UpdateContactRequest,
  ContactSearchParams,
  ContactActivity,
  ContactNote,
  ContactTag,
  PaginatedResponse,
  BulkContactOperation,
  DndSettings
} from '../models';

export class ContactService {
  constructor(private apiClient: APIClient) {}

  /**
   * Create a new contact
   */
  async create(data: CreateContactRequest): Promise<Contact> {
    const endpoint = '/v2/contacts';
    return await this.apiClient.post<Contact>(endpoint, data);
  }

  /**
   * Get contact by ID
   */
  async getById(contactId: string): Promise<Contact> {
    const endpoint = `/v2/contacts/${contactId}`;
    return await this.apiClient.get<Contact>(endpoint);
  }

  /**
   * Update a contact
   */
  async update(contactId: string, data: UpdateContactRequest): Promise<Contact> {
    const endpoint = `/v2/contacts/${contactId}`;
    return await this.apiClient.put<Contact>(endpoint, data);
  }

  /**
   * Delete a contact
   */
  async delete(contactId: string): Promise<void> {
    const endpoint = `/v2/contacts/${contactId}`;
    await this.apiClient.delete(endpoint);
  }

  /**
   * Search contacts
   */
  async search(params: ContactSearchParams): Promise<PaginatedResponse<Contact>> {
    const endpoint = '/v2/contacts';
    return await this.apiClient.get<PaginatedResponse<Contact>>(endpoint, params);
  }

  /**
   * Get contact by email
   */
  async getByEmail(email: string): Promise<Contact | null> {
    const result = await this.search({ email, limit: 1 });
    return result.data.length > 0 ? result.data[0] : null;
  }

  /**
   * Get contact by phone
   */
  async getByPhone(phone: string): Promise<Contact | null> {
    const result = await this.search({ phone, limit: 1 });
    return result.data.length > 0 ? result.data[0] : null;
  }

  /**
   * Bulk create contacts
   */
  async bulkCreate(operation: BulkContactOperation): Promise<{
    successful: Contact[];
    failed: Array<{ contact: CreateContactRequest; error: string }>;
  }> {
    const endpoint = '/v2/contacts/bulk';
    return await this.apiClient.post(endpoint, operation);
  }

  /**
   * Add tags to contact
   */
  async addTags(contactId: string, tags: string[]): Promise<void> {
    const endpoint = `/v2/contacts/${contactId}/tags`;
    await this.apiClient.post(endpoint, { tags });
  }

  /**
   * Remove tags from contact
   */
  async removeTags(contactId: string, tags: string[]): Promise<void> {
    const endpoint = `/v2/contacts/${contactId}/tags`;
    await this.apiClient.delete(endpoint, { data: { tags } });
  }

  /**
   * Get contact tags
   */
  async getTags(contactId: string): Promise<string[]> {
    const contact = await this.getById(contactId);
    return contact.tags?.map(tag => tag.name) || [];
  }

  /**
   * Update DND settings
   */
  async updateDndSettings(contactId: string, settings: DndSettings): Promise<Contact> {
    const endpoint = `/v2/contacts/${contactId}/dnd`;
    return await this.apiClient.put<Contact>(endpoint, settings);
  }

  /**
   * Add custom field value
   */
  async updateCustomField(
    contactId: string,
    fieldKey: string,
    value: any
  ): Promise<Contact> {
    const contact = await this.getById(contactId);
    const customFields = contact.customFields || [];
    
    const existingIndex = customFields.findIndex(f => f.key === fieldKey);
    if (existingIndex >= 0) {
      customFields[existingIndex].value = value;
    } else {
      customFields.push({ id: '', key: fieldKey, value, type: 'text' });
    }
    
    return await this.update(contactId, { 
      id: contactId,
      customFields: customFields.reduce((acc, field) => ({
        ...acc,
        [field.key]: field.value
      }), {})
    });
  }

  /**
   * Get contact activities
   */
  async getActivities(
    contactId: string,
    params?: { limit?: number; offset?: number }
  ): Promise<ContactActivity[]> {
    const endpoint = `/v2/contacts/${contactId}/activities`;
    return await this.apiClient.get<ContactActivity[]>(endpoint, params);
  }

  /**
   * Create a note
   */
  async createNote(contactId: string, body: string): Promise<ContactNote> {
    const endpoint = `/v2/contacts/${contactId}/notes`;
    return await this.apiClient.post<ContactNote>(endpoint, { body });
  }

  /**
   * Get contact notes
   */
  async getNotes(
    contactId: string,
    params?: { limit?: number; offset?: number }
  ): Promise<ContactNote[]> {
    const endpoint = `/v2/contacts/${contactId}/notes`;
    return await this.apiClient.get<ContactNote[]>(endpoint, params);
  }

  /**
   * Update a note
   */
  async updateNote(
    contactId: string,
    noteId: string,
    body: string
  ): Promise<ContactNote> {
    const endpoint = `/v2/contacts/${contactId}/notes/${noteId}`;
    return await this.apiClient.put<ContactNote>(endpoint, { body });
  }

  /**
   * Delete a note
   */
  async deleteNote(contactId: string, noteId: string): Promise<void> {
    const endpoint = `/v2/contacts/${contactId}/notes/${noteId}`;
    await this.apiClient.delete(endpoint);
  }

  /**
   * Merge contacts
   */
  async merge(primaryContactId: string, contactIdsToMerge: string[]): Promise<Contact> {
    const endpoint = `/v2/contacts/${primaryContactId}/merge`;
    return await this.apiClient.post<Contact>(endpoint, { contactIds: contactIdsToMerge });
  }

  /**
   * Get contact by custom field
   */
  async getByCustomField(fieldKey: string, value: any): Promise<Contact[]> {
    // This requires searching all contacts and filtering client-side
    // as GHL doesn't support direct custom field search
    const allContacts: Contact[] = [];
    let page = 1;
    let hasMore = true;
    
    while (hasMore) {
      const result = await this.search({ limit: 100, page });
      allContacts.push(...result.data);
      hasMore = result.meta.currentPage < result.meta.totalPages;
      page++;
    }
    
    return allContacts.filter(contact => 
      contact.customFields?.some(field => 
        field.key === fieldKey && field.value === value
      )
    );
  }

  /**
   * Export contacts
   */
  async export(params: ContactSearchParams): Promise<{
    url: string;
    expiresAt: string;
  }> {
    const endpoint = '/v2/contacts/export';
    return await this.apiClient.post(endpoint, params);
  }

  /**
   * Get contact communication preferences
   */
  async getCommunicationPreferences(contactId: string): Promise<{
    email: boolean;
    sms: boolean;
    call: boolean;
    preferredMethod: string;
  }> {
    const contact = await this.getById(contactId);
    return {
      email: !contact.dndSettings?.email,
      sms: !contact.dndSettings?.sms,
      call: !contact.dndSettings?.call,
      preferredMethod: contact.preferredContactMethod || 'email'
    };
  }

  /**
   * Build MCP resource URI for contact
   */
  buildResourceUri(contactId?: string): string {
    const locationId = this.apiClient['locationId'];
    if (contactId) {
      return `contact://${locationId}/${contactId}`;
    }
    return `contacts://${locationId}`;
  }
}