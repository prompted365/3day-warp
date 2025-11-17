/**
 * Revenue Tracker
 * INDIA TEAM - 35% share model revenue tracking and attribution
 */

import EventEmitter from 'events';
import { 
  RevenueTracking, 
  RevenueModel, 
  AttributionConfig, 
  ActualRevenue,
  RevenueEstimates 
} from '../core/types';

interface ConversionEvent {
  id: string;
  campaignId: string;
  customerId: string;
  type: 'lead' | 'sale' | 'upsell' | 'renewal';
  value: number;
  timestamp: Date;
  touchpoints: TouchPoint[];
  metadata: Record<string, any>;
}

interface TouchPoint {
  campaignId: string;
  channel: string;
  timestamp: Date;
  value: number;
  interactionType: string;
  attribution: number; // 0-1 weight
}

interface RevenueCalculation {
  totalRevenue: number;
  agencyShare: number;
  customerShare: number;
  attributedRevenue: number;
  projectedRevenue: number;
  roi: number;
  breakdownByChannel: ChannelRevenue[];
  breakdownByType: TypeRevenue[];
}

interface ChannelRevenue {
  channel: string;
  revenue: number;
  agencyShare: number;
  conversions: number;
  attribution: number;
}

interface TypeRevenue {
  type: string;
  revenue: number;
  agencyShare: number;
  count: number;
}

interface RevenueProjection {
  campaignId: string;
  timeframe: 'day' | 'week' | 'month' | 'quarter' | 'year';
  estimated: number;
  actual: number;
  variance: number;
  confidence: number;
  factors: ProjectionFactor[];
}

interface ProjectionFactor {
  name: string;
  impact: number;
  confidence: number;
  description: string;
}

export class RevenueTracker extends EventEmitter {
  private conversions: Map<string, ConversionEvent[]>;
  private revenueModels: Map<string, RevenueModel>;
  private attributionConfigs: Map<string, AttributionConfig>;
  private projections: Map<string, RevenueProjection>;
  private industryBenchmarks: Map<string, number>;
  private seasonalFactors: Map<string, number>;

  constructor() {
    super();
    this.conversions = new Map();
    this.revenueModels = new Map();
    this.attributionConfigs = new Map();
    this.projections = new Map();
    this.industryBenchmarks = new Map();
    this.seasonalFactors = new Map();

    this.initializeIndustryBenchmarks();
    this.initializeSeasonalFactors();
  }

  /**
   * Track a conversion event
   */
  async trackConversion(event: ConversionEvent): Promise<void> {
    const campaignId = event.campaignId;
    
    if (!this.conversions.has(campaignId)) {
      this.conversions.set(campaignId, []);
    }

    const conversions = this.conversions.get(campaignId)!;
    conversions.push(event);

    // Calculate attribution for this conversion
    const attribution = await this.calculateAttribution(event);
    
    // Update revenue calculations
    await this.updateRevenueCalculations(campaignId);

    // Update projections
    await this.updateProjections(campaignId);

    this.emit('conversion:tracked', {
      campaignId,
      conversion: event,
      attribution,
      totalRevenue: await this.calculateCampaignRevenue(campaignId)
    });
  }

  /**
   * Calculate campaign revenue with 35% agency share
   */
  async calculateCampaignRevenue(campaignId: string): Promise<ActualRevenue> {
    const conversions = this.conversions.get(campaignId) || [];
    const revenueModel = this.revenueModels.get(campaignId) || this.getDefaultRevenueModel();
    
    // Calculate total revenue from conversions
    const totalRevenue = conversions.reduce((sum, conversion) => {
      const attributedValue = this.getAttributedValue(conversion, revenueModel);
      return sum + attributedValue;
    }, 0);

    // Apply industry and seasonal multipliers
    const industryMultiplier = revenueModel.industryMultiplier || 1;
    const seasonalMultiplier = revenueModel.seasonalAdjustment || 1;
    
    const adjustedRevenue = totalRevenue * industryMultiplier * seasonalMultiplier;

    // Calculate agency share (35%)
    const agencyShare = adjustedRevenue * (revenueModel.sharePercentage / 100);

    return {
      totalRevenue: adjustedRevenue,
      agencyShare,
      conversions: conversions.length,
      orders: conversions.filter(c => c.type === 'sale').length,
      updatedAt: new Date()
    };
  }

  /**
   * Calculate revenue estimates for campaign planning
   */
  async calculateRevenueEstimates(
    campaignId: string,
    audienceSize: number,
    industry: string
  ): Promise<RevenueEstimates> {
    const benchmark = this.industryBenchmarks.get(industry) || 0.02;
    const seasonalFactor = this.getSeasonalFactor();
    
    // Base calculations
    const conversionRate = benchmark * seasonalFactor;
    const averageOrderValue = this.getAverageOrderValue(industry);
    const lifetimeValue = this.getCustomerLifetimeValue(industry);
    
    // Calculate estimates
    const totalRevenue = audienceSize * conversionRate * averageOrderValue;
    const agencyShare = totalRevenue * 0.35; // 35% agency share

    return {
      totalRevenue,
      agencyShare,
      conversionRate,
      averageOrderValue,
      lifetimeValue
    };
  }

  /**
   * Calculate ROI for campaign
   */
  async calculateROI(
    campaignId: string,
    campaignCost: number
  ): Promise<number> {
    const revenue = await this.calculateCampaignRevenue(campaignId);
    const agencyRevenue = revenue.agencyShare;
    
    if (campaignCost === 0) {
      return agencyRevenue > 0 ? Infinity : 0;
    }

    return ((agencyRevenue - campaignCost) / campaignCost) * 100;
  }

  /**
   * Get revenue breakdown by channel
   */
  async getChannelRevenue(campaignId: string): Promise<ChannelRevenue[]> {
    const conversions = this.conversions.get(campaignId) || [];
    const channelMap = new Map<string, ChannelRevenue>();

    for (const conversion of conversions) {
      for (const touchpoint of conversion.touchpoints) {
        if (!channelMap.has(touchpoint.channel)) {
          channelMap.set(touchpoint.channel, {
            channel: touchpoint.channel,
            revenue: 0,
            agencyShare: 0,
            conversions: 0,
            attribution: 0
          });
        }

        const channelRevenue = channelMap.get(touchpoint.channel)!;
        const attributedValue = conversion.value * touchpoint.attribution;
        
        channelRevenue.revenue += attributedValue;
        channelRevenue.agencyShare += attributedValue * 0.35;
        channelRevenue.conversions += 1;
        channelRevenue.attribution += touchpoint.attribution;
      }
    }

    return Array.from(channelMap.values());
  }

  /**
   * Get revenue projections
   */
  async getRevenueProjections(
    campaignId: string,
    timeframe: 'day' | 'week' | 'month' | 'quarter' | 'year'
  ): Promise<RevenueProjection> {
    const existing = this.projections.get(`${campaignId}_${timeframe}`);
    if (existing) {
      return existing;
    }

    const conversions = this.conversions.get(campaignId) || [];
    const revenueModel = this.revenueModels.get(campaignId) || this.getDefaultRevenueModel();
    
    // Calculate historical trend
    const trend = this.calculateRevenueTrend(conversions, timeframe);
    
    // Project future revenue
    const estimated = this.projectRevenue(trend, revenueModel, timeframe);
    
    // Calculate current actual revenue
    const actual = conversions.reduce((sum, conv) => sum + conv.value, 0);
    
    const projection: RevenueProjection = {
      campaignId,
      timeframe,
      estimated,
      actual,
      variance: ((actual - estimated) / estimated) * 100,
      confidence: this.calculateProjectionConfidence(conversions, timeframe),
      factors: this.getProjectionFactors(campaignId, timeframe)
    };

    this.projections.set(`${campaignId}_${timeframe}`, projection);
    return projection;
  }

  /**
   * Set revenue model for campaign
   */
  setRevenueModel(campaignId: string, model: RevenueModel): void {
    if (model.sharePercentage !== 35) {
      throw new Error('Agency share must be 35%');
    }

    this.revenueModels.set(campaignId, model);
  }

  /**
   * Set attribution configuration
   */
  setAttributionConfig(campaignId: string, config: AttributionConfig): void {
    this.attributionConfigs.set(campaignId, config);
  }

  /**
   * Calculate attribution for conversion
   */
  private async calculateAttribution(conversion: ConversionEvent): Promise<TouchPoint[]> {
    const campaignId = conversion.campaignId;
    const config = this.attributionConfigs.get(campaignId) || this.getDefaultAttributionConfig();
    
    // Filter touchpoints within attribution window
    const attributionWindow = config.window * 24 * 60 * 60 * 1000; // Convert days to ms
    const cutoffTime = conversion.timestamp.getTime() - attributionWindow;
    
    const validTouchpoints = conversion.touchpoints.filter(tp => 
      tp.timestamp.getTime() >= cutoffTime
    );

    if (validTouchpoints.length === 0) {
      return [];
    }

    // Apply attribution model
    switch (config.method) {
      case 'first_touch':
        return this.applyFirstTouchAttribution(validTouchpoints);
      
      case 'last_touch':
        return this.applyLastTouchAttribution(validTouchpoints);
      
      case 'linear':
        return this.applyLinearAttribution(validTouchpoints);
      
      case 'time_decay':
        return this.applyTimeDecayAttribution(validTouchpoints, conversion.timestamp);
      
      default:
        return this.applyLinearAttribution(validTouchpoints);
    }
  }

  /**
   * Apply first touch attribution
   */
  private applyFirstTouchAttribution(touchpoints: TouchPoint[]): TouchPoint[] {
    const sorted = touchpoints.sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime());
    return sorted.map((tp, index) => ({
      ...tp,
      attribution: index === 0 ? 1 : 0
    }));
  }

  /**
   * Apply last touch attribution
   */
  private applyLastTouchAttribution(touchpoints: TouchPoint[]): TouchPoint[] {
    const sorted = touchpoints.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
    return sorted.map((tp, index) => ({
      ...tp,
      attribution: index === 0 ? 1 : 0
    }));
  }

  /**
   * Apply linear attribution
   */
  private applyLinearAttribution(touchpoints: TouchPoint[]): TouchPoint[] {
    const attribution = 1 / touchpoints.length;
    return touchpoints.map(tp => ({
      ...tp,
      attribution
    }));
  }

  /**
   * Apply time decay attribution
   */
  private applyTimeDecayAttribution(
    touchpoints: TouchPoint[], 
    conversionTime: Date
  ): TouchPoint[] {
    const halfLife = 7 * 24 * 60 * 60 * 1000; // 7 days in ms
    let totalWeight = 0;

    // Calculate weights
    const weights = touchpoints.map(tp => {
      const timeDiff = conversionTime.getTime() - tp.timestamp.getTime();
      const weight = Math.exp(-timeDiff / halfLife);
      totalWeight += weight;
      return weight;
    });

    // Normalize weights
    return touchpoints.map((tp, index) => ({
      ...tp,
      attribution: weights[index] / totalWeight
    }));
  }

  /**
   * Get attributed value for conversion
   */
  private getAttributedValue(conversion: ConversionEvent, model: RevenueModel): number {
    let baseValue = conversion.value;

    // Apply base value adjustments
    if (model.type === 'fixed') {
      baseValue = model.baseValue;
    } else if (model.type === 'tiered') {
      baseValue = this.applyTieredPricing(conversion.value, model);
    }

    // Apply multipliers
    baseValue *= model.industryMultiplier || 1;
    baseValue *= model.seasonalAdjustment || 1;

    return baseValue;
  }

  /**
   * Apply tiered pricing model
   */
  private applyTieredPricing(value: number, model: RevenueModel): number {
    // Implement tiered pricing logic
    // For now, return base value
    return value;
  }

  /**
   * Update revenue calculations
   */
  private async updateRevenueCalculations(campaignId: string): Promise<void> {
    const revenue = await this.calculateCampaignRevenue(campaignId);
    
    this.emit('revenue:updated', {
      campaignId,
      revenue,
      agencyShare: revenue.agencyShare
    });
  }

  /**
   * Update projections
   */
  private async updateProjections(campaignId: string): Promise<void> {
    const timeframes: Array<'day' | 'week' | 'month' | 'quarter' | 'year'> = 
      ['day', 'week', 'month', 'quarter', 'year'];
    
    for (const timeframe of timeframes) {
      const projection = await this.getRevenueProjections(campaignId, timeframe);
      this.projections.set(`${campaignId}_${timeframe}`, projection);
    }
  }

  /**
   * Calculate revenue trend
   */
  private calculateRevenueTrend(
    conversions: ConversionEvent[],
    timeframe: string
  ): number {
    if (conversions.length === 0) return 0;

    // Get timeframe period in milliseconds
    const period = this.getTimeframePeriod(timeframe);
    const now = Date.now();
    const periods = 3; // Look at last 3 periods

    let totalRevenue = 0;
    let validPeriods = 0;

    for (let i = 0; i < periods; i++) {
      const periodStart = now - ((i + 1) * period);
      const periodEnd = now - (i * period);

      const periodRevenue = conversions
        .filter(c => c.timestamp.getTime() >= periodStart && c.timestamp.getTime() < periodEnd)
        .reduce((sum, c) => sum + c.value, 0);

      if (periodRevenue > 0) {
        totalRevenue += periodRevenue;
        validPeriods++;
      }
    }

    return validPeriods > 0 ? totalRevenue / validPeriods : 0;
  }

  /**
   * Project future revenue
   */
  private projectRevenue(
    trend: number,
    model: RevenueModel,
    timeframe: string
  ): number {
    let projection = trend;

    // Apply seasonal adjustments
    projection *= model.seasonalAdjustment || 1;

    // Apply industry multiplier
    projection *= model.industryMultiplier || 1;

    // Apply growth factor based on timeframe
    const growthFactor = this.getGrowthFactor(timeframe);
    projection *= growthFactor;

    return projection;
  }

  /**
   * Calculate projection confidence
   */
  private calculateProjectionConfidence(
    conversions: ConversionEvent[],
    timeframe: string
  ): number {
    if (conversions.length === 0) return 0;

    // Base confidence on data volume and consistency
    const dataVolume = Math.min(conversions.length / 100, 1); // 0-1 scale
    const consistency = this.calculateConsistency(conversions, timeframe);
    
    return (dataVolume * 0.4 + consistency * 0.6) * 100;
  }

  /**
   * Calculate consistency score
   */
  private calculateConsistency(
    conversions: ConversionEvent[],
    timeframe: string
  ): number {
    if (conversions.length < 2) return 0;

    const period = this.getTimeframePeriod(timeframe);
    const periods = Math.min(5, Math.ceil(conversions.length / 10));
    
    const periodRevenues = [];
    for (let i = 0; i < periods; i++) {
      const periodStart = Date.now() - ((i + 1) * period);
      const periodEnd = Date.now() - (i * period);
      
      const periodRevenue = conversions
        .filter(c => c.timestamp.getTime() >= periodStart && c.timestamp.getTime() < periodEnd)
        .reduce((sum, c) => sum + c.value, 0);
      
      periodRevenues.push(periodRevenue);
    }

    if (periodRevenues.length === 0) return 0;

    // Calculate coefficient of variation
    const mean = periodRevenues.reduce((sum, r) => sum + r, 0) / periodRevenues.length;
    const variance = periodRevenues.reduce((sum, r) => sum + Math.pow(r - mean, 2), 0) / periodRevenues.length;
    const stdDev = Math.sqrt(variance);
    
    const coefficientOfVariation = mean > 0 ? stdDev / mean : 1;
    
    // Return consistency score (lower variation = higher consistency)
    return Math.max(0, 1 - coefficientOfVariation);
  }

  /**
   * Get projection factors
   */
  private getProjectionFactors(
    campaignId: string,
    timeframe: string
  ): ProjectionFactor[] {
    return [
      {
        name: 'Seasonal Trends',
        impact: this.getSeasonalFactor() - 1,
        confidence: 0.8,
        description: 'Historical seasonal patterns for this time period'
      },
      {
        name: 'Industry Benchmarks',
        impact: 0.05,
        confidence: 0.7,
        description: 'Industry-specific conversion rate expectations'
      },
      {
        name: 'Campaign Performance',
        impact: 0.1,
        confidence: 0.9,
        description: 'Historical performance of this campaign'
      }
    ];
  }

  /**
   * Get timeframe period in milliseconds
   */
  private getTimeframePeriod(timeframe: string): number {
    switch (timeframe) {
      case 'day':
        return 24 * 60 * 60 * 1000;
      case 'week':
        return 7 * 24 * 60 * 60 * 1000;
      case 'month':
        return 30 * 24 * 60 * 60 * 1000;
      case 'quarter':
        return 90 * 24 * 60 * 60 * 1000;
      case 'year':
        return 365 * 24 * 60 * 60 * 1000;
      default:
        return 24 * 60 * 60 * 1000;
    }
  }

  /**
   * Get growth factor for timeframe
   */
  private getGrowthFactor(timeframe: string): number {
    // Conservative growth factors
    switch (timeframe) {
      case 'day':
        return 1.01;
      case 'week':
        return 1.05;
      case 'month':
        return 1.15;
      case 'quarter':
        return 1.25;
      case 'year':
        return 1.5;
      default:
        return 1.1;
    }
  }

  /**
   * Get seasonal factor
   */
  private getSeasonalFactor(): number {
    const month = new Date().getMonth();
    return this.seasonalFactors.get(month.toString()) || 1;
  }

  /**
   * Get average order value by industry
   */
  private getAverageOrderValue(industry: string): number {
    const averages = {
      'hvac': 2500,
      'plumbing': 1800,
      'electrical': 1200,
      'landscaping': 800,
      'cleaning': 400,
      'pest_control': 300,
      'roofing': 8000,
      'construction': 15000,
      'automotive': 600,
      'default': 1000
    };

    return averages[industry] || averages['default'];
  }

  /**
   * Get customer lifetime value by industry
   */
  private getCustomerLifetimeValue(industry: string): number {
    const lifetimeValues = {
      'hvac': 5000,
      'plumbing': 3000,
      'electrical': 2500,
      'landscaping': 2000,
      'cleaning': 1500,
      'pest_control': 1200,
      'roofing': 12000,
      'construction': 25000,
      'automotive': 2500,
      'default': 3000
    };

    return lifetimeValues[industry] || lifetimeValues['default'];
  }

  /**
   * Get default revenue model
   */
  private getDefaultRevenueModel(): RevenueModel {
    return {
      type: 'percentage',
      baseValue: 1000,
      sharePercentage: 35,
      industryMultiplier: 1,
      seasonalAdjustment: 1
    };
  }

  /**
   * Get default attribution config
   */
  private getDefaultAttributionConfig(): AttributionConfig {
    return {
      window: 30,
      method: 'linear',
      touchpoints: ['sms', 'email', 'phone', 'website']
    };
  }

  /**
   * Initialize industry benchmarks
   */
  private initializeIndustryBenchmarks(): void {
    this.industryBenchmarks.set('hvac', 0.03);
    this.industryBenchmarks.set('plumbing', 0.025);
    this.industryBenchmarks.set('electrical', 0.028);
    this.industryBenchmarks.set('landscaping', 0.02);
    this.industryBenchmarks.set('cleaning', 0.035);
    this.industryBenchmarks.set('pest_control', 0.04);
    this.industryBenchmarks.set('roofing', 0.015);
    this.industryBenchmarks.set('construction', 0.01);
    this.industryBenchmarks.set('automotive', 0.022);
  }

  /**
   * Initialize seasonal factors
   */
  private initializeSeasonalFactors(): void {
    // Monthly multipliers (0 = Jan, 11 = Dec)
    this.seasonalFactors.set('0', 0.9);  // January
    this.seasonalFactors.set('1', 0.95); // February
    this.seasonalFactors.set('2', 1.1);  // March
    this.seasonalFactors.set('3', 1.2);  // April
    this.seasonalFactors.set('4', 1.3);  // May
    this.seasonalFactors.set('5', 1.4);  // June
    this.seasonalFactors.set('6', 1.35); // July
    this.seasonalFactors.set('7', 1.3);  // August
    this.seasonalFactors.set('8', 1.2);  // September
    this.seasonalFactors.set('9', 1.1);  // October
    this.seasonalFactors.set('10', 0.95); // November
    this.seasonalFactors.set('11', 0.8);  // December
  }
}