/**
 * Form models for GHL API v2
 */

import { Timestamps, ResourceIdentifier } from './common.models';

export interface Form extends ResourceIdentifier, Timestamps {
  name: string;
  slug?: string;
  fields: FormField[];
  settings?: FormSettings;
  isActive?: boolean;
  submissions?: number;
}

export interface FormField {
  id: string;
  label: string;
  fieldKey: string;
  type: FormFieldType;
  placeholder?: string;
  required?: boolean;
  options?: FormFieldOption[];
  validation?: FieldValidation;
  order: number;
}

export interface FormSubmission extends ResourceIdentifier, Timestamps {
  formId: string;
  contactId?: string;
  data: Record<string, any>;
  source?: string;
  ip?: string;
  userAgent?: string;
  pageUrl?: string;
  utmParameters?: UTMParameters;
}

export interface FormSubmissionSearchParams {
  formId: string;
  contactId?: string;
  createdAfter?: string;
  createdBefore?: string;
  limit?: number;
  offset?: number;
}

export type FormFieldType = 
  | 'text'
  | 'email'
  | 'phone'
  | 'number'
  | 'textarea'
  | 'select'
  | 'multiselect'
  | 'checkbox'
  | 'radio'
  | 'date'
  | 'time'
  | 'datetime'
  | 'file'
  | 'hidden';

export interface FormFieldOption {
  label: string;
  value: string;
}

export interface FieldValidation {
  minLength?: number;
  maxLength?: number;
  pattern?: string;
  min?: number;
  max?: number;
  customMessage?: string;
}

export interface FormSettings {
  submitButtonText?: string;
  successMessage?: string;
  redirectUrl?: string;
  notifications?: FormNotification[];
  captchaEnabled?: boolean;
  autoResponseEnabled?: boolean;
  autoResponseMessage?: string;
}

export interface FormNotification {
  type: 'email' | 'sms';
  recipient: string;
  subject?: string;
  message?: string;
}

export interface UTMParameters {
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
  utm_term?: string;
  utm_content?: string;
}

export interface FormStats {
  formId: string;
  views: number;
  submissions: number;
  conversionRate: number;
  lastSubmission?: string;
}