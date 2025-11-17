/**
 * Campaign Engine Core
 * INDIA TEAM - Automated multi-channel campaign orchestration
 */

import EventEmitter from 'events';
import { 
  Campaign, 
  CampaignStatus, 
  CampaignQueue,
  CampaignResult,
  ChannelType,
  TriggerType
} from './types';
import { CampaignQueue as QueueManager } from '../queue/queue-manager';
import { WeatherTriggerService } from '../triggers/weather-trigger';
import { RevenueTracker } from '../revenue/revenue-tracker';
import { ChannelOrchestrator } from './channel-orchestrator';
import { SegmentEngine } from './segment-engine';
import { TemplateEngine } from './template-engine';
import { MetricsCollector } from '../analytics/metrics-collector';
import { ABTestEngine } from '../analytics/ab-test-engine';

export class CampaignEngine extends EventEmitter {
  private queueManager: QueueManager;
  private weatherTrigger: WeatherTriggerService;
  private revenueTracker: RevenueTracker;
  private channelOrchestrator: ChannelOrchestrator;
  private segmentEngine: SegmentEngine;
  private templateEngine: TemplateEngine;
  private metricsCollector: MetricsCollector;
  private abTestEngine: ABTestEngine;
  private campaigns: Map<string, Campaign>;
  private isRunning: boolean = false;

  constructor() {
    super();
    this.campaigns = new Map();
    this.initializeServices();
  }

  private initializeServices(): void {
    this.queueManager = new QueueManager();
    this.weatherTrigger = new WeatherTriggerService();
    this.revenueTracker = new RevenueTracker();
    this.channelOrchestrator = new ChannelOrchestrator();
    this.segmentEngine = new SegmentEngine();
    this.templateEngine = new TemplateEngine();
    this.metricsCollector = new MetricsCollector();
    this.abTestEngine = new ABTestEngine();

    // Set up event listeners
    this.setupEventHandlers();
  }

  private setupEventHandlers(): void {
    // Weather trigger events
    this.weatherTrigger.on('trigger:activated', (data) => {
      this.handleWeatherTrigger(data);
    });

    // Queue processing events
    this.queueManager.on('job:ready', (job) => {
      this.processCampaignJob(job);
    });

    // Revenue tracking events
    this.channelOrchestrator.on('conversion:tracked', (data) => {
      this.revenueTracker.trackConversion(data);
    });

    // Metrics collection
    this.channelOrchestrator.on('message:sent', (data) => {
      this.metricsCollector.recordSend(data);
    });

    this.channelOrchestrator.on('message:delivered', (data) => {
      this.metricsCollector.recordDelivery(data);
    });

    this.channelOrchestrator.on('message:opened', (data) => {
      this.metricsCollector.recordOpen(data);
    });

    this.channelOrchestrator.on('message:clicked', (data) => {
      this.metricsCollector.recordClick(data);
    });
  }

  /**
   * Start the campaign engine
   */
  async start(): Promise<void> {
    if (this.isRunning) {
      throw new Error('Campaign engine is already running');
    }

    this.isRunning = true;
    this.emit('engine:started');

    // Start all services
    await Promise.all([
      this.queueManager.start(),
      this.weatherTrigger.start(),
      this.channelOrchestrator.start(),
      this.metricsCollector.start()
    ]);

    // Load active campaigns
    await this.loadActiveCampaigns();

    // Start processing loop
    this.startProcessingLoop();
  }

  /**
   * Stop the campaign engine
   */
  async stop(): Promise<void> {
    this.isRunning = false;
    
    await Promise.all([
      this.queueManager.stop(),
      this.weatherTrigger.stop(),
      this.channelOrchestrator.stop(),
      this.metricsCollector.stop()
    ]);

    this.emit('engine:stopped');
  }

  /**
   * Create a new campaign
   */
  async createCampaign(campaign: Campaign): Promise<Campaign> {
    // Validate campaign
    this.validateCampaign(campaign);

    // Generate ID if not provided
    if (!campaign.id) {
      campaign.id = this.generateCampaignId();
    }

    // Set timestamps
    campaign.createdAt = new Date();
    campaign.updatedAt = new Date();

    // Initialize metrics
    campaign.metrics = {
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

    // Store campaign
    this.campaigns.set(campaign.id, campaign);

    // Schedule if needed
    if (campaign.status === CampaignStatus.SCHEDULED) {
      await this.scheduleCampaign(campaign);
    }

    // Set up triggers
    await this.setupCampaignTriggers(campaign);

    this.emit('campaign:created', campaign);
    return campaign;
  }

  /**
   * Update an existing campaign
   */
  async updateCampaign(id: string, updates: Partial<Campaign>): Promise<Campaign> {
    const campaign = this.campaigns.get(id);
    if (!campaign) {
      throw new Error(`Campaign ${id} not found`);
    }

    // Merge updates
    const updatedCampaign = {
      ...campaign,
      ...updates,
      updatedAt: new Date()
    };

    // Re-validate
    this.validateCampaign(updatedCampaign);

    // Update stored campaign
    this.campaigns.set(id, updatedCampaign);

    // Update triggers if needed
    if (updates.triggers || updates.status) {
      await this.updateCampaignTriggers(updatedCampaign);
    }

    this.emit('campaign:updated', updatedCampaign);
    return updatedCampaign;
  }

  /**
   * Execute a campaign
   */
  async executeCampaign(campaignId: string): Promise<CampaignResult> {
    const campaign = this.campaigns.get(campaignId);
    if (!campaign) {
      throw new Error(`Campaign ${campaignId} not found`);
    }

    const executionId = this.generateExecutionId();
    const startTime = new Date();

    try {
      // Update campaign status
      campaign.status = CampaignStatus.ACTIVE;
      this.campaigns.set(campaignId, campaign);

      // Get audience
      const audience = await this.segmentEngine.getAudience(campaign.audience);

      // Determine variant if A/B testing
      let variant = null;
      if (campaign.abTest && campaign.abTest.status === 'running') {
        variant = this.abTestEngine.selectVariant(campaign.abTest);
      }

      // Process each recipient
      const results = await this.processAudience(campaign, audience, variant);

      // Calculate final metrics
      const metrics = await this.metricsCollector.getCampaignMetrics(campaignId);
      
      // Calculate revenue
      const revenue = await this.revenueTracker.calculateCampaignRevenue(campaignId);

      // Update campaign metrics
      campaign.metrics = metrics;
      campaign.revenue.actual = revenue;

      // Mark as completed if not recurring
      if (campaign.schedule.type !== 'recurring') {
        campaign.status = CampaignStatus.COMPLETED;
      }

      this.campaigns.set(campaignId, campaign);

      const result: CampaignResult = {
        campaignId,
        executionId,
        startedAt: startTime,
        completedAt: new Date(),
        metrics,
        revenue,
        errors: results.errors,
        logs: results.logs
      };

      this.emit('campaign:executed', result);
      return result;

    } catch (error) {
      // Handle execution failure
      campaign.status = CampaignStatus.PAUSED;
      this.campaigns.set(campaignId, campaign);

      throw error;
    }
  }

  /**
   * Process audience for campaign
   */
  private async processAudience(
    campaign: Campaign, 
    audience: any[], 
    variant?: any
  ): Promise<any> {
    const errors = [];
    const logs = [];
    const batchSize = 100;
    
    // Process in batches
    for (let i = 0; i < audience.length; i += batchSize) {
      const batch = audience.slice(i, i + batchSize);
      
      try {
        await this.processBatch(campaign, batch, variant);
        
        logs.push({
          timestamp: new Date(),
          level: 'info',
          message: `Processed batch ${i / batchSize + 1} of ${Math.ceil(audience.length / batchSize)}`,
          metadata: { batchSize: batch.length }
        });
      } catch (error) {
        errors.push({
          code: 'BATCH_PROCESSING_ERROR',
          message: error.message,
          recipientCount: batch.length,
          timestamp: new Date()
        });
      }

      // Rate limiting
      await this.delay(1000);
    }

    return { errors, logs };
  }

  /**
   * Process a batch of recipients
   */
  private async processBatch(
    campaign: Campaign,
    recipients: any[],
    variant?: any
  ): Promise<void> {
    const promises = recipients.map(recipient => 
      this.processRecipient(campaign, recipient, variant)
    );

    await Promise.allSettled(promises);
  }

  /**
   * Process individual recipient
   */
  private async processRecipient(
    campaign: Campaign,
    recipient: any,
    variant?: any
  ): Promise<void> {
    // Get enabled channels
    const enabledChannels = campaign.channels
      .filter(ch => ch.enabled)
      .sort((a, b) => a.sequence - b.sequence);

    for (const channelConfig of enabledChannels) {
      try {
        // Render template with personalization
        const message = await this.templateEngine.render(
          channelConfig.template,
          {
            campaign,
            recipient,
            variant,
            weather: await this.weatherTrigger.getCurrentWeather(recipient.location)
          }
        );

        // Send through channel
        const result = await this.channelOrchestrator.send(
          channelConfig.type,
          recipient,
          message,
          {
            campaignId: campaign.id,
            executionId: this.generateExecutionId()
          }
        );

        // If successful, break (unless we need to send on all channels)
        if (result.success) {
          break;
        }

        // Try fallback channel if configured
        if (!result.success && channelConfig.fallback) {
          await this.channelOrchestrator.send(
            channelConfig.fallback,
            recipient,
            message,
            {
              campaignId: campaign.id,
              executionId: this.generateExecutionId(),
              isFallback: true
            }
          );
        }

        // Delay between channels if configured
        if (channelConfig.delay) {
          await this.delay(channelConfig.delay * 60 * 1000);
        }

      } catch (error) {
        this.emit('recipient:error', {
          campaignId: campaign.id,
          recipientId: recipient.id,
          channel: channelConfig.type,
          error: error.message
        });
      }
    }
  }

  /**
   * Schedule a campaign
   */
  private async scheduleCampaign(campaign: Campaign): Promise<void> {
    const job: CampaignQueue = {
      id: this.generateJobId(),
      campaignId: campaign.id,
      scheduledAt: campaign.schedule.startDate || new Date(),
      priority: this.calculatePriority(campaign),
      status: 'pending',
      attempts: 0,
      metadata: {
        type: campaign.type,
        triggers: campaign.triggers
      }
    };

    await this.queueManager.enqueue(job);
  }

  /**
   * Set up campaign triggers
   */
  private async setupCampaignTriggers(campaign: Campaign): Promise<void> {
    for (const trigger of campaign.triggers) {
      switch (trigger.type) {
        case TriggerType.WEATHER:
          await this.weatherTrigger.registerCampaign(campaign.id, trigger);
          break;
        case TriggerType.TEMPERATURE:
          await this.weatherTrigger.registerCampaign(campaign.id, trigger);
          break;
        case TriggerType.EVENT:
          // Register with event system
          break;
        case TriggerType.CUSTOMER_ACTION:
          // Register with customer action tracker
          break;
      }
    }
  }

  /**
   * Handle weather trigger activation
   */
  private async handleWeatherTrigger(data: any): Promise<void> {
    const { campaignId, triggerData } = data;
    
    const campaign = this.campaigns.get(campaignId);
    if (!campaign || campaign.status !== CampaignStatus.ACTIVE) {
      return;
    }

    // Check if we should execute based on schedule constraints
    if (!this.isWithinSchedule(campaign)) {
      return;
    }

    // Queue for execution
    const job: CampaignQueue = {
      id: this.generateJobId(),
      campaignId: campaign.id,
      scheduledAt: new Date(),
      priority: 10, // High priority for triggered campaigns
      status: 'pending',
      attempts: 0,
      metadata: {
        trigger: 'weather',
        triggerData
      }
    };

    await this.queueManager.enqueue(job);
  }

  /**
   * Process campaign job from queue
   */
  private async processCampaignJob(job: CampaignQueue): Promise<void> {
    try {
      await this.executeCampaign(job.campaignId);
      await this.queueManager.markComplete(job.id);
    } catch (error) {
      await this.queueManager.markFailed(job.id, error.message);
    }
  }

  /**
   * Load active campaigns on startup
   */
  private async loadActiveCampaigns(): Promise<void> {
    // In production, this would load from database
    // For now, we'll emit an event
    this.emit('campaigns:loading');
  }

  /**
   * Start the main processing loop
   */
  private startProcessingLoop(): void {
    setInterval(async () => {
      if (!this.isRunning) return;

      try {
        // Process queue
        await this.queueManager.processNext();

        // Check for scheduled campaigns
        await this.checkScheduledCampaigns();

        // Update metrics
        await this.updateCampaignMetrics();

      } catch (error) {
        this.emit('engine:error', error);
      }
    }, 5000); // Check every 5 seconds
  }

  /**
   * Check for campaigns that need to be scheduled
   */
  private async checkScheduledCampaigns(): Promise<void> {
    const now = new Date();

    for (const [id, campaign] of this.campaigns) {
      if (campaign.status === CampaignStatus.SCHEDULED) {
        if (campaign.schedule.startDate && campaign.schedule.startDate <= now) {
          await this.executeCampaign(id);
        }
      }
    }
  }

  /**
   * Update campaign metrics
   */
  private async updateCampaignMetrics(): Promise<void> {
    for (const [id, campaign] of this.campaigns) {
      if (campaign.status === CampaignStatus.ACTIVE) {
        const metrics = await this.metricsCollector.getCampaignMetrics(id);
        const revenue = await this.revenueTracker.calculateCampaignRevenue(id);
        
        campaign.metrics = metrics;
        campaign.revenue.actual = revenue;
        
        // Calculate ROI
        const cost = campaign.revenue.estimates.totalRevenue * 0.1; // Assume 10% cost
        campaign.metrics.roi = ((revenue.totalRevenue - cost) / cost) * 100;
        
        this.campaigns.set(id, campaign);
      }
    }
  }

  /**
   * Validate campaign configuration
   */
  private validateCampaign(campaign: Campaign): void {
    if (!campaign.name) {
      throw new Error('Campaign name is required');
    }

    if (!campaign.type) {
      throw new Error('Campaign type is required');
    }

    if (!campaign.channels || campaign.channels.length === 0) {
      throw new Error('At least one channel must be configured');
    }

    if (!campaign.audience) {
      throw new Error('Audience segment is required');
    }

    // Validate revenue model
    if (!campaign.revenue || !campaign.revenue.model) {
      throw new Error('Revenue model is required');
    }

    if (campaign.revenue.model.sharePercentage !== 35) {
      throw new Error('Agency share must be 35%');
    }
  }

  /**
   * Check if campaign is within scheduled window
   */
  private isWithinSchedule(campaign: Campaign): boolean {
    const now = new Date();
    
    // Check date range
    if (campaign.schedule.startDate && now < campaign.schedule.startDate) {
      return false;
    }

    if (campaign.schedule.endDate && now > campaign.schedule.endDate) {
      return false;
    }

    // Check time window
    if (campaign.schedule.sendWindow) {
      const currentHour = now.getHours();
      const currentDay = now.getDay();

      if (!campaign.schedule.sendWindow.daysOfWeek.includes(currentDay)) {
        return false;
      }

      if (currentHour < campaign.schedule.sendWindow.startHour ||
          currentHour > campaign.schedule.sendWindow.endHour) {
        return false;
      }
    }

    // Check blackout dates
    if (campaign.schedule.blackoutDates) {
      const today = now.toDateString();
      if (campaign.schedule.blackoutDates.some(date => date.toDateString() === today)) {
        return false;
      }
    }

    return true;
  }

  /**
   * Calculate campaign priority
   */
  private calculatePriority(campaign: Campaign): number {
    let priority = 5; // Default

    // Higher priority for revenue-generating campaigns
    if (campaign.revenue.estimates.totalRevenue > 10000) {
      priority += 3;
    }

    // Higher priority for time-sensitive campaigns
    if (campaign.type === 'emergency_response' || campaign.type === 'weather_triggered') {
      priority += 5;
    }

    // Lower priority for maintenance reminders
    if (campaign.type === 'maintenance_reminder') {
      priority -= 2;
    }

    return Math.min(10, Math.max(1, priority));
  }

  /**
   * Helper: Generate campaign ID
   */
  private generateCampaignId(): string {
    return `campaign_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Helper: Generate execution ID
   */
  private generateExecutionId(): string {
    return `exec_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Helper: Generate job ID
   */
  private generateJobId(): string {
    return `job_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Helper: Delay function
   */
  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  /**
   * Get campaign by ID
   */
  getCampaign(id: string): Campaign | undefined {
    return this.campaigns.get(id);
  }

  /**
   * Get all campaigns
   */
  getAllCampaigns(): Campaign[] {
    return Array.from(this.campaigns.values());
  }

  /**
   * Get campaigns by status
   */
  getCampaignsByStatus(status: CampaignStatus): Campaign[] {
    return Array.from(this.campaigns.values())
      .filter(campaign => campaign.status === status);
  }
}