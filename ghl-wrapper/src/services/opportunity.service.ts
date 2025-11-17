/**
 * Opportunity Service for GHL API v2
 * Implements all opportunity-related operations
 */

import { APIClient } from '../api';
import {
  Opportunity,
  CreateOpportunityRequest,
  UpdateOpportunityRequest,
  OpportunitySearchParams,
  OpportunityActivity,
  OpportunityNote,
  Pipeline,
  PipelineStage,
  PaginatedResponse,
  OpportunityStatus
} from '../models';

export class OpportunityService {
  constructor(private apiClient: APIClient) {}

  /**
   * Create a new opportunity
   */
  async create(data: CreateOpportunityRequest): Promise<Opportunity> {
    const endpoint = '/v2/opportunities';
    return await this.apiClient.post<Opportunity>(endpoint, data);
  }

  /**
   * Get opportunity by ID
   */
  async getById(opportunityId: string): Promise<Opportunity> {
    const endpoint = `/v2/opportunities/${opportunityId}`;
    return await this.apiClient.get<Opportunity>(endpoint);
  }

  /**
   * Update an opportunity
   */
  async update(opportunityId: string, data: UpdateOpportunityRequest): Promise<Opportunity> {
    const endpoint = `/v2/opportunities/${opportunityId}`;
    return await this.apiClient.put<Opportunity>(endpoint, data);
  }

  /**
   * Delete an opportunity
   */
  async delete(opportunityId: string): Promise<void> {
    const endpoint = `/v2/opportunities/${opportunityId}`;
    await this.apiClient.delete(endpoint);
  }

  /**
   * Search opportunities
   */
  async search(params: OpportunitySearchParams): Promise<PaginatedResponse<Opportunity>> {
    const endpoint = '/v2/opportunities';
    return await this.apiClient.get<PaginatedResponse<Opportunity>>(endpoint, params);
  }

  /**
   * Move opportunity to different stage
   */
  async moveToStage(
    opportunityId: string,
    pipelineStageId: string
  ): Promise<Opportunity> {
    return await this.update(opportunityId, {
      id: opportunityId,
      pipelineStageId
    });
  }

  /**
   * Update opportunity status
   */
  async updateStatus(
    opportunityId: string,
    status: OpportunityStatus,
    lostReason?: string
  ): Promise<Opportunity> {
    const updates: UpdateOpportunityRequest = {
      id: opportunityId,
      status
    };
    
    if (status === 'lost' && lostReason) {
      updates.lostReason = lostReason;
    }
    
    return await this.update(opportunityId, updates);
  }

  /**
   * Mark opportunity as won
   */
  async markAsWon(opportunityId: string): Promise<Opportunity> {
    return await this.updateStatus(opportunityId, 'won');
  }

  /**
   * Mark opportunity as lost
   */
  async markAsLost(opportunityId: string, reason: string): Promise<Opportunity> {
    return await this.updateStatus(opportunityId, 'lost', reason);
  }

  /**
   * Get opportunities by contact
   */
  async getByContact(
    contactId: string,
    params?: OpportunitySearchParams
  ): Promise<PaginatedResponse<Opportunity>> {
    return await this.search({
      ...params,
      contactId
    });
  }

  /**
   * Get opportunities by pipeline
   */
  async getByPipeline(
    pipelineId: string,
    params?: OpportunitySearchParams
  ): Promise<PaginatedResponse<Opportunity>> {
    return await this.search({
      ...params,
      pipelineId
    });
  }

  /**
   * Get opportunities by stage
   */
  async getByStage(
    pipelineStageId: string,
    params?: OpportunitySearchParams
  ): Promise<PaginatedResponse<Opportunity>> {
    return await this.search({
      ...params,
      pipelineStageId
    });
  }

  /**
   * Get pipelines
   */
  async getPipelines(): Promise<Pipeline[]> {
    const endpoint = '/v2/pipelines';
    return await this.apiClient.get<Pipeline[]>(endpoint);
  }

  /**
   * Get pipeline by ID
   */
  async getPipeline(pipelineId: string): Promise<Pipeline> {
    const endpoint = `/v2/pipelines/${pipelineId}`;
    return await this.apiClient.get<Pipeline>(endpoint);
  }

  /**
   * Get pipeline stages
   */
  async getPipelineStages(pipelineId: string): Promise<PipelineStage[]> {
    const pipeline = await this.getPipeline(pipelineId);
    return pipeline.stages;
  }

  /**
   * Add tags to opportunity
   */
  async addTags(opportunityId: string, tags: string[]): Promise<void> {
    const opportunity = await this.getById(opportunityId);
    const currentTags = opportunity.tags || [];
    const newTags = [...new Set([...currentTags, ...tags])];
    
    await this.update(opportunityId, {
      id: opportunityId,
      tags: newTags
    });
  }

  /**
   * Remove tags from opportunity
   */
  async removeTags(opportunityId: string, tags: string[]): Promise<void> {
    const opportunity = await this.getById(opportunityId);
    const currentTags = opportunity.tags || [];
    const newTags = currentTags.filter(tag => !tags.includes(tag));
    
    await this.update(opportunityId, {
      id: opportunityId,
      tags: newTags
    });
  }

  /**
   * Update custom field
   */
  async updateCustomField(
    opportunityId: string,
    fieldKey: string,
    value: any
  ): Promise<Opportunity> {
    const opportunity = await this.getById(opportunityId);
    const customFields = opportunity.customFields || [];
    
    const existingIndex = customFields.findIndex(f => f.key === fieldKey);
    if (existingIndex >= 0) {
      customFields[existingIndex].value = value;
    } else {
      customFields.push({ id: '', key: fieldKey, value, type: 'text' });
    }
    
    return await this.update(opportunityId, {
      id: opportunityId,
      customFields: customFields.reduce((acc, field) => ({
        ...acc,
        [field.key]: field.value
      }), {})
    });
  }

  /**
   * Get opportunity activities
   */
  async getActivities(
    opportunityId: string,
    params?: { limit?: number; offset?: number }
  ): Promise<OpportunityActivity[]> {
    const endpoint = `/v2/opportunities/${opportunityId}/activities`;
    return await this.apiClient.get<OpportunityActivity[]>(endpoint, params);
  }

  /**
   * Create a note
   */
  async createNote(opportunityId: string, body: string): Promise<OpportunityNote> {
    const endpoint = `/v2/opportunities/${opportunityId}/notes`;
    return await this.apiClient.post<OpportunityNote>(endpoint, { body });
  }

  /**
   * Get opportunity notes
   */
  async getNotes(
    opportunityId: string,
    params?: { limit?: number; offset?: number }
  ): Promise<OpportunityNote[]> {
    const endpoint = `/v2/opportunities/${opportunityId}/notes`;
    return await this.apiClient.get<OpportunityNote[]>(endpoint, params);
  }

  /**
   * Calculate pipeline metrics
   */
  async getPipelineMetrics(pipelineId: string): Promise<{
    total: number;
    byStage: Record<string, number>;
    totalValue: number;
    averageValue: number;
    conversionRate: number;
  }> {
    const opportunities = await this.getByPipeline(pipelineId, { limit: 1000 });
    const stages = await this.getPipelineStages(pipelineId);
    
    const byStage: Record<string, number> = {};
    stages.forEach(stage => {
      byStage[stage.id] = 0;
    });
    
    let totalValue = 0;
    let wonCount = 0;
    
    opportunities.data.forEach(opp => {
      byStage[opp.pipelineStageId] = (byStage[opp.pipelineStageId] || 0) + 1;
      totalValue += opp.value || 0;
      if (opp.status === 'won') wonCount++;
    });
    
    return {
      total: opportunities.meta.total,
      byStage,
      totalValue,
      averageValue: opportunities.meta.total > 0 ? totalValue / opportunities.meta.total : 0,
      conversionRate: opportunities.meta.total > 0 ? (wonCount / opportunities.meta.total) * 100 : 0
    };
  }

  /**
   * Get opportunity forecast
   */
  async getForecast(params: {
    pipelineId?: string;
    dateFrom: string;
    dateTo: string;
  }): Promise<{
    expected: number;
    best: number;
    worst: number;
  }> {
    const opportunities = await this.search({
      pipelineId: params.pipelineId,
      status: 'open',
      createdAfter: params.dateFrom,
      createdBefore: params.dateTo
    });
    
    let expected = 0;
    let best = 0;
    let worst = 0;
    
    for (const opp of opportunities.data) {
      const stage = await this.getPipelineStages(opp.pipelineId)
        .then(stages => stages.find(s => s.id === opp.pipelineStageId));
      
      const probability = stage?.probability || 50;
      const value = opp.value || 0;
      
      expected += value * (probability / 100);
      best += value;
      worst += value * 0.1; // Assume 10% worst case
    }
    
    return { expected, best, worst };
  }

  /**
   * Build MCP resource URI for opportunity
   */
  buildResourceUri(opportunityId?: string): string {
    const locationId = this.apiClient['locationId'];
    if (opportunityId) {
      return `opportunity://${locationId}/${opportunityId}`;
    }
    return `opportunities://${locationId}`;
  }
}