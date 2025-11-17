/**
 * Opportunity models for GHL API v2
 */

import { CustomField, Timestamps, ResourceIdentifier } from './common.models';

export interface Opportunity extends ResourceIdentifier, Timestamps {
  name: string;
  pipelineId: string;
  pipelineStageId: string;
  contactId: string;
  value: number;
  currency?: string;
  status: OpportunityStatus;
  assignedTo?: string;
  source?: string;
  lostReason?: string;
  lastActivity?: string;
  wonDate?: string;
  lostDate?: string;
  customFields?: CustomField[];
  tags?: string[];
  notes?: string;
}

export interface CreateOpportunityRequest {
  name: string;
  pipelineId: string;
  pipelineStageId: string;
  contactId: string;
  value?: number;
  currency?: string;
  assignedTo?: string;
  source?: string;
  customFields?: Record<string, any>;
  tags?: string[];
  notes?: string;
}

export interface UpdateOpportunityRequest extends Partial<CreateOpportunityRequest> {
  id: string;
  status?: OpportunityStatus;
  lostReason?: string;
}

export interface OpportunitySearchParams {
  pipelineId?: string;
  pipelineStageId?: string;
  contactId?: string;
  assignedTo?: string;
  status?: OpportunityStatus;
  createdAfter?: string;
  createdBefore?: string;
  limit?: number;
  offset?: number;
}

export type OpportunityStatus = 'open' | 'won' | 'lost' | 'abandoned';

export interface Pipeline {
  id: string;
  name: string;
  locationId: string;
  stages: PipelineStage[];
  createdAt: string;
  updatedAt: string;
}

export interface PipelineStage {
  id: string;
  name: string;
  order: number;
  pipelineId: string;
  probability?: number;
}

export interface OpportunityActivity {
  id: string;
  opportunityId: string;
  type: 'note' | 'email' | 'call' | 'meeting' | 'stage_change';
  description: string;
  createdAt: string;
  user?: string;
}

export interface OpportunityNote {
  id: string;
  opportunityId: string;
  body: string;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}