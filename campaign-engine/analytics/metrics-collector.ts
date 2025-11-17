/**
 * Metrics Collector
 * INDIA TEAM - Campaign performance analytics and tracking
 */

import EventEmitter from 'events';
import { CampaignMetrics, ChannelType } from '../core/types';

interface MetricEvent {
  type: 'send' | 'delivery' | 'open' | 'click' | 'conversion' | 'unsubscribe' | 'complaint';
  campaignId: string;
  channel: ChannelType;
  messageId: string;
  timestamp: Date;
  recipientId: string;
  metadata?: Record<string, any>;
}

interface CampaignMetricData {
  campaignId: string;
  events: MetricEvent[];
  aggregated: CampaignMetrics;
  lastUpdated: Date;
}

interface ChannelMetrics {
  channel: ChannelType;
  sent: number;
  delivered: number;
  opened: number;
  clicked: number;
  converted: number;
  unsubscribed: number;
  complained: number;
  deliveryRate: number;
  openRate: number;
  clickRate: number;
  conversionRate: number;
}

interface TimeSeriesData {
  timestamp: Date;
  metrics: CampaignMetrics;
}

interface MetricsReport {
  campaignId: string;
  period: 'hour' | 'day' | 'week' | 'month';
  startDate: Date;
  endDate: Date;
  summary: CampaignMetrics;
  channelBreakdown: ChannelMetrics[];
  timeSeries: TimeSeriesData[];
  trends: MetricTrend[];
}

interface MetricTrend {
  metric: string;
  trend: 'up' | 'down' | 'stable';
  change: number;
  significance: number;
}

export class MetricsCollector extends EventEmitter {
  private campaignMetrics: Map<string, CampaignMetricData>;
  private realtimeBuffer: MetricEvent[];
  private aggregationInterval: number = 60000; // 1 minute
  private bufferSize: number = 1000;
  private isRunning: boolean = false;
  private aggregationTimer: NodeJS.Timeout | null = null;

  constructor() {
    super();
    this.campaignMetrics = new Map();
    this.realtimeBuffer = [];
  }

  /**
   * Start the metrics collector
   */
  async start(): Promise<void> {
    if (this.isRunning) {
      return;
    }

    this.isRunning = true;
    this.emit('collector:started');

    // Start aggregation timer
    this.aggregationTimer = setInterval(() => {
      this.aggregateMetrics();
    }, this.aggregationInterval);

    // Load historical data
    await this.loadHistoricalData();
  }

  /**
   * Stop the metrics collector
   */
  async stop(): Promise<void> {
    this.isRunning = false;

    if (this.aggregationTimer) {
      clearInterval(this.aggregationTimer);
      this.aggregationTimer = null;
    }

    // Final aggregation
    this.aggregateMetrics();

    // Persist data
    await this.persistData();

    this.emit('collector:stopped');
  }

  /**
   * Record a send event
   */
  recordSend(data: {
    campaignId: string;
    channel: ChannelType;
    messageId: string;
    recipientId: string;
    metadata?: Record<string, any>;
  }): void {
    this.recordEvent({
      type: 'send',
      campaignId: data.campaignId,
      channel: data.channel,
      messageId: data.messageId,
      recipientId: data.recipientId,
      timestamp: new Date(),
      metadata: data.metadata
    });
  }

  /**
   * Record a delivery event
   */
  recordDelivery(data: {
    campaignId: string;
    channel: ChannelType;
    messageId: string;
    recipientId: string;
    metadata?: Record<string, any>;
  }): void {
    this.recordEvent({
      type: 'delivery',
      campaignId: data.campaignId,
      channel: data.channel,
      messageId: data.messageId,
      recipientId: data.recipientId,
      timestamp: new Date(),
      metadata: data.metadata
    });
  }

  /**
   * Record an open event
   */
  recordOpen(data: {
    campaignId: string;
    channel: ChannelType;
    messageId: string;
    recipientId: string;
    metadata?: Record<string, any>;
  }): void {
    this.recordEvent({
      type: 'open',
      campaignId: data.campaignId,
      channel: data.channel,
      messageId: data.messageId,
      recipientId: data.recipientId,
      timestamp: new Date(),
      metadata: data.metadata
    });
  }

  /**
   * Record a click event
   */
  recordClick(data: {
    campaignId: string;
    channel: ChannelType;
    messageId: string;
    recipientId: string;
    url?: string;
    metadata?: Record<string, any>;
  }): void {
    this.recordEvent({
      type: 'click',
      campaignId: data.campaignId,
      channel: data.channel,
      messageId: data.messageId,
      recipientId: data.recipientId,
      timestamp: new Date(),
      metadata: { ...data.metadata, url: data.url }
    });
  }

  /**
   * Record a conversion event
   */
  recordConversion(data: {
    campaignId: string;
    channel: ChannelType;
    messageId: string;
    recipientId: string;
    value: number;
    metadata?: Record<string, any>;
  }): void {
    this.recordEvent({
      type: 'conversion',
      campaignId: data.campaignId,
      channel: data.channel,
      messageId: data.messageId,
      recipientId: data.recipientId,
      timestamp: new Date(),
      metadata: { ...data.metadata, value: data.value }
    });
  }

  /**
   * Get current campaign metrics
   */
  getCampaignMetrics(campaignId: string): CampaignMetrics {
    const data = this.campaignMetrics.get(campaignId);
    if (!data) {
      return this.getEmptyMetrics();
    }

    return data.aggregated;
  }

  /**
   * Get metrics for all campaigns
   */
  getAllCampaignMetrics(): Map<string, CampaignMetrics> {
    const result = new Map<string, CampaignMetrics>();
    
    for (const [campaignId, data] of this.campaignMetrics) {
      result.set(campaignId, data.aggregated);
    }

    return result;
  }

  /**
   * Get channel breakdown for campaign
   */
  getChannelMetrics(campaignId: string): ChannelMetrics[] {
    const data = this.campaignMetrics.get(campaignId);
    if (!data) {
      return [];
    }

    const channelMap = new Map<ChannelType, ChannelMetrics>();

    // Initialize channels
    for (const event of data.events) {
      if (!channelMap.has(event.channel)) {
        channelMap.set(event.channel, {
          channel: event.channel,
          sent: 0,
          delivered: 0,
          opened: 0,
          clicked: 0,
          converted: 0,
          unsubscribed: 0,
          complained: 0,
          deliveryRate: 0,
          openRate: 0,
          clickRate: 0,
          conversionRate: 0
        });
      }
    }

    // Aggregate by channel
    for (const event of data.events) {
      const metrics = channelMap.get(event.channel)!;
      
      switch (event.type) {
        case 'send':
          metrics.sent++;
          break;
        case 'delivery':
          metrics.delivered++;
          break;
        case 'open':
          metrics.opened++;
          break;
        case 'click':
          metrics.clicked++;
          break;
        case 'conversion':
          metrics.converted++;
          break;
        case 'unsubscribe':
          metrics.unsubscribed++;
          break;
        case 'complaint':
          metrics.complained++;
          break;
      }
    }

    // Calculate rates
    for (const metrics of channelMap.values()) {
      metrics.deliveryRate = metrics.sent > 0 ? metrics.delivered / metrics.sent : 0;
      metrics.openRate = metrics.delivered > 0 ? metrics.opened / metrics.delivered : 0;
      metrics.clickRate = metrics.opened > 0 ? metrics.clicked / metrics.opened : 0;
      metrics.conversionRate = metrics.clicked > 0 ? metrics.converted / metrics.clicked : 0;
    }

    return Array.from(channelMap.values());
  }

  /**
   * Generate comprehensive metrics report
   */
  generateReport(
    campaignId: string,
    period: 'hour' | 'day' | 'week' | 'month',
    startDate: Date,
    endDate: Date
  ): MetricsReport {
    const data = this.campaignMetrics.get(campaignId);
    if (!data) {
      throw new Error(`Campaign ${campaignId} not found`);
    }

    // Filter events by date range
    const filteredEvents = data.events.filter(event =>
      event.timestamp >= startDate && event.timestamp <= endDate
    );

    // Calculate summary metrics
    const summary = this.calculateMetricsFromEvents(filteredEvents);

    // Get channel breakdown
    const channelBreakdown = this.getChannelMetrics(campaignId);

    // Generate time series data
    const timeSeries = this.generateTimeSeries(filteredEvents, period);

    // Calculate trends
    const trends = this.calculateTrends(timeSeries);

    return {
      campaignId,
      period,
      startDate,
      endDate,
      summary,
      channelBreakdown,
      timeSeries,
      trends
    };
  }

  /**
   * Get real-time metrics
   */
  getRealtimeMetrics(): {
    eventsPerSecond: number;
    bufferSize: number;
    recentEvents: MetricEvent[];
  } {
    const recentEvents = this.realtimeBuffer.slice(-10);
    const eventsPerSecond = this.calculateEventsPerSecond();

    return {
      eventsPerSecond,
      bufferSize: this.realtimeBuffer.length,
      recentEvents
    };
  }

  /**
   * Record a metric event
   */
  private recordEvent(event: MetricEvent): void {
    // Add to realtime buffer
    this.realtimeBuffer.push(event);

    // Trim buffer if too large
    if (this.realtimeBuffer.length > this.bufferSize) {
      this.realtimeBuffer = this.realtimeBuffer.slice(-this.bufferSize);
    }

    // Emit realtime event
    this.emit('metric:recorded', event);

    // Trigger immediate aggregation for critical events
    if (event.type === 'conversion') {
      this.aggregateMetrics();
    }
  }

  /**
   * Aggregate metrics from buffer
   */
  private aggregateMetrics(): void {
    if (this.realtimeBuffer.length === 0) {
      return;
    }

    // Group events by campaign
    const campaignEvents = new Map<string, MetricEvent[]>();
    
    for (const event of this.realtimeBuffer) {
      if (!campaignEvents.has(event.campaignId)) {
        campaignEvents.set(event.campaignId, []);
      }
      campaignEvents.get(event.campaignId)!.push(event);
    }

    // Update campaign metrics
    for (const [campaignId, events] of campaignEvents) {
      this.updateCampaignMetrics(campaignId, events);
    }

    // Clear buffer
    this.realtimeBuffer = [];

    this.emit('metrics:aggregated', {
      timestamp: new Date(),
      campaignCount: campaignEvents.size,
      eventCount: this.realtimeBuffer.length
    });
  }

  /**
   * Update campaign metrics with new events
   */
  private updateCampaignMetrics(campaignId: string, events: MetricEvent[]): void {
    let data = this.campaignMetrics.get(campaignId);
    
    if (!data) {
      data = {
        campaignId,
        events: [],
        aggregated: this.getEmptyMetrics(),
        lastUpdated: new Date()
      };
      this.campaignMetrics.set(campaignId, data);
    }

    // Add new events
    data.events.push(...events);

    // Recalculate aggregated metrics
    data.aggregated = this.calculateMetricsFromEvents(data.events);
    data.lastUpdated = new Date();

    this.emit('campaign:metrics_updated', {
      campaignId,
      metrics: data.aggregated,
      eventCount: events.length
    });
  }

  /**
   * Calculate metrics from events
   */
  private calculateMetricsFromEvents(events: MetricEvent[]): CampaignMetrics {
    const metrics = this.getEmptyMetrics();
    let totalRevenue = 0;

    for (const event of events) {
      switch (event.type) {
        case 'send':
          metrics.sent++;
          break;
        case 'delivery':
          metrics.delivered++;
          break;
        case 'open':
          metrics.opened++;
          break;
        case 'click':
          metrics.clicked++;
          break;
        case 'conversion':
          metrics.converted++;
          if (event.metadata?.value) {
            totalRevenue += event.metadata.value;
          }
          break;
        case 'unsubscribe':
          metrics.unsubscribed++;
          break;
        case 'complaint':
          metrics.complained++;
          break;
      }
    }

    // Calculate derived metrics
    metrics.revenue = totalRevenue;
    metrics.engagementRate = metrics.delivered > 0 ? 
      (metrics.opened + metrics.clicked) / metrics.delivered : 0;
    
    // Calculate ROI (simplified)
    const estimatedCost = metrics.sent * 0.01; // $0.01 per send
    metrics.roi = estimatedCost > 0 ? 
      ((totalRevenue - estimatedCost) / estimatedCost) * 100 : 0;

    metrics.costPerAcquisition = metrics.converted > 0 ? 
      estimatedCost / metrics.converted : 0;

    return metrics;
  }

  /**
   * Generate time series data
   */
  private generateTimeSeries(events: MetricEvent[], period: string): TimeSeriesData[] {
    const timeSeriesMap = new Map<string, MetricEvent[]>();
    
    // Group events by time period
    for (const event of events) {
      const periodKey = this.getPeriodKey(event.timestamp, period);
      
      if (!timeSeriesMap.has(periodKey)) {
        timeSeriesMap.set(periodKey, []);
      }
      timeSeriesMap.get(periodKey)!.push(event);
    }

    // Calculate metrics for each period
    const timeSeries: TimeSeriesData[] = [];
    
    for (const [periodKey, periodEvents] of timeSeriesMap) {
      const timestamp = this.parsePeriodKey(periodKey, period);
      const metrics = this.calculateMetricsFromEvents(periodEvents);
      
      timeSeries.push({ timestamp, metrics });
    }

    // Sort by timestamp
    timeSeries.sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime());

    return timeSeries;
  }

  /**
   * Calculate trends from time series
   */
  private calculateTrends(timeSeries: TimeSeriesData[]): MetricTrend[] {
    if (timeSeries.length < 2) {
      return [];
    }

    const trends: MetricTrend[] = [];
    const current = timeSeries[timeSeries.length - 1];
    const previous = timeSeries[timeSeries.length - 2];

    const metricsToAnalyze = [
      'sent', 'delivered', 'opened', 'clicked', 'converted', 'revenue'
    ];

    for (const metric of metricsToAnalyze) {
      const currentValue = current.metrics[metric as keyof CampaignMetrics] as number;
      const previousValue = previous.metrics[metric as keyof CampaignMetrics] as number;
      
      if (previousValue === 0) continue;

      const change = ((currentValue - previousValue) / previousValue) * 100;
      const trend = change > 5 ? 'up' : change < -5 ? 'down' : 'stable';
      const significance = Math.abs(change);

      trends.push({
        metric,
        trend,
        change,
        significance
      });
    }

    return trends;
  }

  /**
   * Get period key for grouping
   */
  private getPeriodKey(timestamp: Date, period: string): string {
    const year = timestamp.getFullYear();
    const month = timestamp.getMonth();
    const day = timestamp.getDate();
    const hour = timestamp.getHours();

    switch (period) {
      case 'hour':
        return `${year}-${month}-${day}-${hour}`;
      case 'day':
        return `${year}-${month}-${day}`;
      case 'week':
        const weekStart = new Date(timestamp);
        weekStart.setDate(day - timestamp.getDay());
        return `${weekStart.getFullYear()}-W${Math.ceil(weekStart.getDate() / 7)}`;
      case 'month':
        return `${year}-${month}`;
      default:
        return `${year}-${month}-${day}`;
    }
  }

  /**
   * Parse period key back to timestamp
   */
  private parsePeriodKey(key: string, period: string): Date {
    const parts = key.split('-');
    
    switch (period) {
      case 'hour':
        return new Date(parseInt(parts[0]), parseInt(parts[1]), parseInt(parts[2]), parseInt(parts[3]));
      case 'day':
        return new Date(parseInt(parts[0]), parseInt(parts[1]), parseInt(parts[2]));
      case 'week':
        const year = parseInt(parts[0]);
        const week = parseInt(parts[1].substring(1));
        const date = new Date(year, 0, 1);
        date.setDate(date.getDate() + (week - 1) * 7);
        return date;
      case 'month':
        return new Date(parseInt(parts[0]), parseInt(parts[1]));
      default:
        return new Date(parseInt(parts[0]), parseInt(parts[1]), parseInt(parts[2]));
    }
  }

  /**
   * Calculate events per second
   */
  private calculateEventsPerSecond(): number {
    const now = Date.now();
    const oneSecondAgo = now - 1000;
    
    const recentEvents = this.realtimeBuffer.filter(event =>
      event.timestamp.getTime() > oneSecondAgo
    );

    return recentEvents.length;
  }

  /**
   * Get empty metrics object
   */
  private getEmptyMetrics(): CampaignMetrics {
    return {
      sent: 0,
      delivered: 0,
      opened: 0,
      clicked: 0,
      converted: 0,
      revenue: 0,
      roi: 0,
      costPerAcquisition: 0,
      engagementRate: 0,
      unsubscribed: 0,
      complained: 0
    };
  }

  /**
   * Load historical data
   */
  private async loadHistoricalData(): Promise<void> {
    // In production, this would load from database
    this.emit('data:loading');
  }

  /**
   * Persist data to storage
   */
  private async persistData(): Promise<void> {
    // In production, this would save to database
    this.emit('data:persisting', {
      campaignCount: this.campaignMetrics.size,
      bufferSize: this.realtimeBuffer.length
    });
  }
}