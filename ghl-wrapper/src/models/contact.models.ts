/**
 * Contact models for GHL API v2
 */

import { CustomField, Address, Tag, Timestamps, ResourceIdentifier } from './common.models';

export interface Contact extends ResourceIdentifier, Timestamps {
  firstName: string;
  lastName: string;
  name?: string;
  email?: string;
  phone?: string;
  companyName?: string;
  website?: string;
  address?: Address;
  source?: string;
  type?: ContactType;
  assignedTo?: string;
  tags?: Tag[];
  customFields?: CustomField[];
  dnd?: boolean;
  dndSettings?: DndSettings;
  timezone?: string;
  preferredContactMethod?: 'email' | 'phone' | 'sms';
  notes?: string;
  lastActivity?: string;
  dateOfBirth?: string;
}

export interface CreateContactRequest {
  firstName: string;
  lastName: string;
  email?: string;
  phone?: string;
  companyName?: string;
  website?: string;
  address?: Address;
  source?: string;
  type?: ContactType;
  assignedTo?: string;
  tags?: string[];
  customFields?: Record<string, any>;
  dnd?: boolean;
  dndSettings?: DndSettings;
  timezone?: string;
  notes?: string;
}

export interface UpdateContactRequest extends Partial<CreateContactRequest> {
  id: string;
}

export interface ContactSearchParams {
  query?: string;
  email?: string;
  phone?: string;
  tag?: string;
  assignedTo?: string;
  createdAfter?: string;
  createdBefore?: string;
  updatedAfter?: string;
  updatedBefore?: string;
  limit?: number;
  offset?: number;
}

export interface DndSettings {
  email?: boolean;
  sms?: boolean;
  call?: boolean;
  fb?: boolean;
  gmb?: boolean;
}

export type ContactType = 'lead' | 'prospect' | 'customer' | 'client' | 'other';

export interface BulkContactOperation {
  contacts: CreateContactRequest[];
  skipDuplicates?: boolean;
}

export interface ContactActivity {
  id: string;
  contactId: string;
  type: string;
  description: string;
  createdAt: string;
  user?: string;
}

export interface ContactTag {
  contactId: string;
  tags: string[];
}

export interface ContactNote {
  id: string;
  contactId: string;
  body: string;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}