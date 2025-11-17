/**
 * Form Service for GHL API v2
 * Implements all form and submission operations
 */

import { APIClient } from '../api';
import {
  Form,
  FormField,
  FormSubmission,
  FormSubmissionSearchParams,
  FormStats,
  PaginatedResponse,
  UTMParameters
} from '../models';

export class FormService {
  constructor(private apiClient: APIClient) {}

  /**
   * Get all forms
   */
  async getForms(params?: { limit?: number; offset?: number }): Promise<Form[]> {
    const endpoint = '/v2/forms';
    return await this.apiClient.get<Form[]>(endpoint, params);
  }

  /**
   * Get form by ID
   */
  async getFormById(formId: string): Promise<Form> {
    const endpoint = `/v2/forms/${formId}`;
    return await this.apiClient.get<Form>(endpoint);
  }

  /**
   * Get form by slug
   */
  async getFormBySlug(slug: string): Promise<Form | null> {
    const forms = await this.getForms();
    return forms.find(form => form.slug === slug) || null;
  }

  /**
   * Get form submissions
   */
  async getSubmissions(
    formId: string,
    params?: Omit<FormSubmissionSearchParams, 'formId'>
  ): Promise<PaginatedResponse<FormSubmission>> {
    const endpoint = `/v2/forms/${formId}/submissions`;
    return await this.apiClient.get<PaginatedResponse<FormSubmission>>(endpoint, params);
  }

  /**
   * Get submission by ID
   */
  async getSubmissionById(formId: string, submissionId: string): Promise<FormSubmission> {
    const endpoint = `/v2/forms/${formId}/submissions/${submissionId}`;
    return await this.apiClient.get<FormSubmission>(endpoint);
  }

  /**
   * Get submissions by contact
   */
  async getSubmissionsByContact(
    contactId: string,
    params?: { limit?: number; offset?: number }
  ): Promise<FormSubmission[]> {
    // This requires searching across all forms
    const forms = await this.getForms();
    const allSubmissions: FormSubmission[] = [];
    
    for (const form of forms) {
      const submissions = await this.getSubmissions(form.id, {
        contactId,
        ...params
      });
      allSubmissions.push(...submissions.data);
    }
    
    return allSubmissions;
  }

  /**
   * Submit a form (for testing)
   */
  async submitForm(
    formId: string,
    data: Record<string, any>,
    metadata?: {
      contactId?: string;
      source?: string;
      pageUrl?: string;
      utmParameters?: UTMParameters;
    }
  ): Promise<FormSubmission> {
    const endpoint = `/v2/forms/${formId}/submissions`;
    return await this.apiClient.post<FormSubmission>(endpoint, {
      data,
      ...metadata
    });
  }

  /**
   * Get form fields
   */
  async getFormFields(formId: string): Promise<FormField[]> {
    const form = await this.getFormById(formId);
    return form.fields;
  }

  /**
   * Validate form data
   */
  async validateFormData(
    formId: string,
    data: Record<string, any>
  ): Promise<{
    valid: boolean;
    errors: Record<string, string>;
  }> {
    const fields = await this.getFormFields(formId);
    const errors: Record<string, string> = {};
    
    for (const field of fields) {
      const value = data[field.fieldKey];
      
      // Check required fields
      if (field.required && !value) {
        errors[field.fieldKey] = `${field.label} is required`;
        continue;
      }
      
      // Validate based on field type
      if (value) {
        switch (field.type) {
          case 'email':
            if (!this.isValidEmail(value)) {
              errors[field.fieldKey] = 'Invalid email address';
            }
            break;
            
          case 'phone':
            if (!this.isValidPhone(value)) {
              errors[field.fieldKey] = 'Invalid phone number';
            }
            break;
            
          case 'number':
            if (isNaN(Number(value))) {
              errors[field.fieldKey] = 'Must be a number';
            } else if (field.validation) {
              const num = Number(value);
              if (field.validation.min !== undefined && num < field.validation.min) {
                errors[field.fieldKey] = `Must be at least ${field.validation.min}`;
              }
              if (field.validation.max !== undefined && num > field.validation.max) {
                errors[field.fieldKey] = `Must be at most ${field.validation.max}`;
              }
            }
            break;
            
          case 'text':
          case 'textarea':
            if (field.validation) {
              if (field.validation.minLength && value.length < field.validation.minLength) {
                errors[field.fieldKey] = `Must be at least ${field.validation.minLength} characters`;
              }
              if (field.validation.maxLength && value.length > field.validation.maxLength) {
                errors[field.fieldKey] = `Must be at most ${field.validation.maxLength} characters`;
              }
              if (field.validation.pattern) {
                const regex = new RegExp(field.validation.pattern);
                if (!regex.test(value)) {
                  errors[field.fieldKey] = field.validation.customMessage || 'Invalid format';
                }
              }
            }
            break;
        }
      }
    }
    
    return {
      valid: Object.keys(errors).length === 0,
      errors
    };
  }

  /**
   * Get form statistics
   */
  async getFormStats(formId: string): Promise<FormStats> {
    const endpoint = `/v2/forms/${formId}/stats`;
    return await this.apiClient.get<FormStats>(endpoint);
  }

  /**
   * Get form conversion rate
   */
  async getConversionRate(
    formId: string,
    params?: {
      startDate?: string;
      endDate?: string;
    }
  ): Promise<{
    views: number;
    submissions: number;
    conversionRate: number;
  }> {
    const stats = await this.getFormStats(formId);
    return {
      views: stats.views,
      submissions: stats.submissions,
      conversionRate: stats.conversionRate
    };
  }

  /**
   * Export form submissions
   */
  async exportSubmissions(
    formId: string,
    format: 'csv' | 'excel' | 'json',
    params?: FormSubmissionSearchParams
  ): Promise<{
    url: string;
    expiresAt: string;
  }> {
    const endpoint = `/v2/forms/${formId}/submissions/export`;
    return await this.apiClient.post(endpoint, {
      format,
      ...params
    });
  }

  /**
   * Get form embed code
   */
  async getEmbedCode(formId: string, options?: {
    width?: string;
    height?: string;
    showTitle?: boolean;
    showDescription?: boolean;
  }): Promise<{
    iframe: string;
    script: string;
    directUrl: string;
  }> {
    const form = await this.getFormById(formId);
    const baseUrl = 'https://app.gohighlevel.com';
    const directUrl = `${baseUrl}/forms/${form.slug || formId}`;
    
    const iframeOptions = {
      width: options?.width || '100%',
      height: options?.height || '500px',
      showTitle: options?.showTitle ?? true,
      showDescription: options?.showDescription ?? true
    };
    
    const queryParams = new URLSearchParams({
      showTitle: String(iframeOptions.showTitle),
      showDescription: String(iframeOptions.showDescription)
    });
    
    return {
      iframe: `<iframe src="${directUrl}?${queryParams}" width="${iframeOptions.width}" height="${iframeOptions.height}" frameborder="0"></iframe>`,
      script: `<script src="${baseUrl}/forms/embed.js" data-form-id="${formId}"></script>`,
      directUrl
    };
  }

  /**
   * Duplicate a form submission (for resubmission)
   */
  async duplicateSubmission(
    formId: string,
    submissionId: string,
    updates?: Record<string, any>
  ): Promise<FormSubmission> {
    const original = await this.getSubmissionById(formId, submissionId);
    const newData = {
      ...original.data,
      ...updates
    };
    
    return await this.submitForm(formId, newData, {
      contactId: original.contactId,
      source: 'duplicate'
    });
  }

  /**
   * Helper: Validate email
   */
  private isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  /**
   * Helper: Validate phone
   */
  private isValidPhone(phone: string): boolean {
    const phoneRegex = /^\+?[\d\s\-\(\)]+$/;
    return phoneRegex.test(phone) && phone.replace(/\D/g, '').length >= 10;
  }

  /**
   * Build MCP resource URI
   */
  buildResourceUri(formId?: string, submissionId?: string): string {
    const locationId = this.apiClient['locationId'];
    if (submissionId && formId) {
      return `form-submission://${locationId}/${formId}/${submissionId}`;
    } else if (formId) {
      return `form://${locationId}/${formId}`;
    }
    return `forms://${locationId}`;
  }
}