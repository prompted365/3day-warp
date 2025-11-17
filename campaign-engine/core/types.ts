/**
 * Campaign Engine Core Types
 * INDIA TEAM - Revenue-generating campaign automation
 */

export interface Campaign {
  id: string;
  type: CampaignType;
  name: string;
  description: string;
  status: CampaignStatus;
  triggers: CampaignTrigger[];
  audience: AudienceSegment;
  channels: ChannelConfig[];
  schedule: CampaignSchedule;
  revenue: RevenueTracking;
  abTest?: ABTestConfig;
  metrics: CampaignMetrics;
  createdAt: Date;
  updatedAt: Date;
  createdBy: string;
}

export enum CampaignType {
  SEASONAL = 'seasonal',
  WEATHER_TRIGGERED = 'weather_triggered',
  DATABASE_REACTIVATION = 'database_reactivation',
  REVIEW_REQUEST = 'review_request',
  EMERGENCY_RESPONSE = 'emergency_response',
  MAINTENANCE_REMINDER = 'maintenance_reminder',
  CUSTOM = 'custom'
}

export enum CampaignStatus {
  DRAFT = 'draft',
  SCHEDULED = 'scheduled',
  ACTIVE = 'active',
  PAUSED = 'paused',
  COMPLETED = 'completed',
  ARCHIVED = 'archived'
}

export interface CampaignTrigger {
  type: TriggerType;
  conditions: TriggerCondition[];
  priority: number;
}

export enum TriggerType {
  MANUAL = 'manual',
  SCHEDULED = 'scheduled',
  WEATHER = 'weather',
  TEMPERATURE = 'temperature',
  EVENT = 'event',
  CUSTOMER_ACTION = 'customer_action',
  SYSTEM_ALERT = 'system_alert'
}

export interface TriggerCondition {
  field: string;
  operator: 'equals' | 'greater_than' | 'less_than' | 'contains' | 'between';
  value: any;
  threshold?: number;
}

export interface AudienceSegment {
  id: string;
  name: string;
  criteria: SegmentCriteria[];
  estimatedSize: number;
  tags: string[];
}

export interface SegmentCriteria {
  field: string;
  operator: string;
  value: any;
  logic: 'AND' | 'OR';
}

export interface ChannelConfig {
  type: ChannelType;
  enabled: boolean;
  template: MessageTemplate;
  sequence: number;
  delay?: number; // Minutes
  fallback?: ChannelType;
}

export enum ChannelType {
  SMS = 'sms',
  EMAIL = 'email',
  PHONE = 'phone',
  PUSH = 'push',
  IN_APP = 'in_app'
}

export interface MessageTemplate {
  id: string;
  subject?: string;
  body: string;
  variables: TemplateVariable[];
  mediaUrls?: string[];
  callToAction?: CallToAction;
}

export interface TemplateVariable {
  key: string;
  type: 'customer' | 'service' | 'dynamic' | 'weather' | 'revenue';
  source: string;
  fallback?: string;
}

export interface CallToAction {
  text: string;
  url: string;
  trackingCode: string;
}

export interface CampaignSchedule {
  type: 'immediate' | 'scheduled' | 'recurring' | 'trigger_based';
  startDate?: Date;
  endDate?: Date;
  timezone: string;
  recurrence?: RecurrencePattern;
  blackoutDates?: Date[];
  sendWindow?: TimeWindow;
}

export interface RecurrencePattern {
  frequency: 'daily' | 'weekly' | 'monthly' | 'seasonal';
  interval: number;
  daysOfWeek?: number[];
  dayOfMonth?: number;
  monthsOfYear?: number[];
}

export interface TimeWindow {
  startHour: number;
  endHour: number;
  daysOfWeek: number[];
}

export interface RevenueTracking {
  model: RevenueModel;
  attribution: AttributionConfig;
  estimates: RevenueEstimates;
  actual: ActualRevenue;
}

export interface RevenueModel {
  type: 'fixed' | 'percentage' | 'tiered';
  baseValue: number;
  sharePercentage: number; // 35% for agency
  industryMultiplier: number;
  seasonalAdjustment: number;
}

export interface AttributionConfig {
  window: number; // Days
  method: 'first_touch' | 'last_touch' | 'linear' | 'time_decay';
  touchpoints: string[];
}

export interface RevenueEstimates {
  totalRevenue: number;
  agencyShare: number;
  conversionRate: number;
  averageOrderValue: number;
  lifetimeValue: number;
}

export interface ActualRevenue {
  totalRevenue: number;
  agencyShare: number;
  conversions: number;
  orders: number;
  updatedAt: Date;
}

export interface ABTestConfig {
  id: string;
  name: string;
  variants: ABTestVariant[];
  splitRatio: number[];
  metrics: string[];
  status: 'draft' | 'running' | 'completed';
  winner?: string;
  confidence?: number;
}

export interface ABTestVariant {
  id: string;
  name: string;
  changes: VariantChange[];
  performance: VariantMetrics;
}

export interface VariantChange {
  type: 'template' | 'timing' | 'channel' | 'offer';
  field: string;
  value: any;
}

export interface VariantMetrics {
  impressions: number;
  clicks: number;
  conversions: number;
  revenue: number;
  confidence: number;
}

export interface CampaignMetrics {
  sent: number;
  delivered: number;
  opened: number;
  clicked: number;
  converted: number;
  revenue: number;
  roi: number;
  costPerAcquisition: number;
  engagementRate: number;
  unsubscribed: number;
  complained: number;
}

export interface WeatherTrigger {
  type: 'temperature' | 'condition' | 'forecast' | 'alert';
  threshold: WeatherThreshold;
  location: LocationConfig;
  leadTime: number; // Hours
}

export interface WeatherThreshold {
  temperature?: {
    min?: number;
    max?: number;
    unit: 'fahrenheit' | 'celsius';
  };
  condition?: string[];
  severity?: 'low' | 'medium' | 'high' | 'extreme';
}

export interface LocationConfig {
  type: 'customer' | 'service_area' | 'fixed';
  radius?: number;
  coordinates?: {
    lat: number;
    lng: number;
  };
}

export interface CampaignQueue {
  id: string;
  campaignId: string;
  scheduledAt: Date;
  priority: number;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  attempts: number;
  lastError?: string;
  metadata: Record<string, any>;
}

export interface CampaignResult {
  campaignId: string;
  executionId: string;
  startedAt: Date;
  completedAt: Date;
  metrics: CampaignMetrics;
  revenue: ActualRevenue;
  errors: CampaignError[];
  logs: ExecutionLog[];
}

export interface CampaignError {
  code: string;
  message: string;
  channel?: ChannelType;
  recipientCount: number;
  timestamp: Date;
}

export interface ExecutionLog {
  timestamp: Date;
  level: 'info' | 'warning' | 'error';
  message: string;
  metadata?: Record<string, any>;
}