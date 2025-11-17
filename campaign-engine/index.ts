/**
 * Campaign Engine - Main Export
 * INDIA TEAM - Automated multi-channel campaign system
 */

// Core Engine
export { CampaignEngine } from './core/engine';

// Types
export * from './core/types';

// Components
export { ChannelOrchestrator } from './core/channel-orchestrator';
export { TemplateEngine } from './core/template-engine';
export { SegmentEngine } from './core/segment-engine';

// Services
export { WeatherTriggerService } from './triggers/weather-trigger';
export { RevenueTracker } from './revenue/revenue-tracker';
export { QueueManager } from './queue/queue-manager';

// Analytics
export { ABTestEngine } from './analytics/ab-test-engine';
export { MetricsCollector } from './analytics/metrics-collector';

// Templates
export { CAMPAIGN_TEMPLATES, getTemplatesForIndustry, getTemplateById } from './templates/campaign-templates';

// UI Components (if using React)
export { CampaignDashboard } from './ui/campaign-dashboard';
export { CampaignBuilder } from './ui/campaign-builder';

/**
 * Initialize Campaign Engine with default configuration
 */
export const initializeCampaignEngine = async (config?: {
  weatherApiKey?: string;
  enableWeatherTriggers?: boolean;
  enableRevenueTracking?: boolean;
  enableAbTesting?: boolean;
  queueConfig?: any;
}): Promise<CampaignEngine> => {
  const engine = new CampaignEngine();
  
  // Initialize with configuration
  if (config?.weatherApiKey) {
    // Configure weather service
  }
  
  // Start the engine
  await engine.start();
  
  return engine;
};

/**
 * Campaign Engine Factory
 */
export class CampaignEngineFactory {
  static async create(config?: {
    weatherApiKey?: string;
    enableWeatherTriggers?: boolean;
    enableRevenueTracking?: boolean;
    enableAbTesting?: boolean;
    queueConfig?: any;
  }): Promise<CampaignEngine> {
    return initializeCampaignEngine(config);
  }
}

/**
 * Quick Start Examples
 */
export const quickStartExamples = {
  /**
   * Create a seasonal HVAC campaign
   */
  createSeasonalHVACCampaign: async (engine: CampaignEngine) => {
    const template = CAMPAIGN_TEMPLATES.SEASONAL_HVAC_SUMMER;
    const campaign = await engine.createCampaign({
      id: 'seasonal_hvac_summer_2024',
      name: template.name,
      description: template.description,
      type: template.type,
      status: 'draft',
      triggers: template.triggers,
      channels: template.channels,
      audience: {
        id: 'hvac_customers',
        name: 'HVAC Customers',
        criteria: [
          {
            field: 'industry',
            operator: 'equals',
            value: 'hvac',
            logic: 'AND'
          }
        ],
        estimatedSize: 500,
        tags: ['hvac', 'summer']
      },
      schedule: {
        type: 'trigger_based',
        timezone: 'America/Phoenix',
        sendWindow: {
          startHour: 9,
          endHour: 17,
          daysOfWeek: [1, 2, 3, 4, 5] // Monday-Friday
        }
      },
      revenue: template.revenue,
      createdAt: new Date(),
      updatedAt: new Date(),
      createdBy: 'system',
      metrics: {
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
      }
    });
    
    return campaign;
  },

  /**
   * Create a weather-triggered emergency campaign
   */
  createEmergencyWeatherCampaign: async (engine: CampaignEngine) => {
    const template = CAMPAIGN_TEMPLATES.WEATHER_EMERGENCY_HVAC;
    const campaign = await engine.createCampaign({
      id: 'weather_emergency_hvac',
      name: template.name,
      description: template.description,
      type: template.type,
      status: 'active',
      triggers: template.triggers,
      channels: template.channels,
      audience: {
        id: 'hvac_emergency_customers',
        name: 'HVAC Emergency Customers',
        criteria: [
          {
            field: 'industry',
            operator: 'equals',
            value: 'hvac',
            logic: 'AND'
          },
          {
            field: 'preferences.optOut',
            operator: 'equals',
            value: false,
            logic: 'AND'
          }
        ],
        estimatedSize: 1200,
        tags: ['hvac', 'emergency', 'weather']
      },
      schedule: {
        type: 'trigger_based',
        timezone: 'America/Phoenix',
        sendWindow: {
          startHour: 0,
          endHour: 23,
          daysOfWeek: [0, 1, 2, 3, 4, 5, 6] // All days
        }
      },
      revenue: template.revenue,
      createdAt: new Date(),
      updatedAt: new Date(),
      createdBy: 'system',
      metrics: {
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
      }
    });
    
    return campaign;
  },

  /**
   * Create a customer reactivation campaign
   */
  createReactivationCampaign: async (engine: CampaignEngine) => {
    const template = CAMPAIGN_TEMPLATES.REACTIVATION_GENERAL;
    const campaign = await engine.createCampaign({
      id: 'customer_reactivation',
      name: template.name,
      description: template.description,
      type: template.type,
      status: 'scheduled',
      triggers: template.triggers,
      channels: template.channels,
      audience: {
        id: 'inactive_customers',
        name: 'Inactive Customers',
        criteria: [
          {
            field: 'lastServiceDate',
            operator: 'date_before',
            value: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000).toISOString(),
            logic: 'AND'
          },
          {
            field: 'preferences.optOut',
            operator: 'equals',
            value: false,
            logic: 'AND'
          }
        ],
        estimatedSize: 800,
        tags: ['inactive', 'reactivation']
      },
      schedule: {
        type: 'scheduled',
        startDate: new Date(Date.now() + 24 * 60 * 60 * 1000), // Tomorrow
        timezone: 'America/Phoenix',
        sendWindow: {
          startHour: 10,
          endHour: 16,
          daysOfWeek: [2, 3, 4] // Tuesday-Thursday
        }
      },
      revenue: template.revenue,
      createdAt: new Date(),
      updatedAt: new Date(),
      createdBy: 'system',
      metrics: {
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
      }
    });
    
    return campaign;
  }
};

/**
 * Utility Functions
 */
export const utils = {
  /**
   * Calculate campaign ROI
   */
  calculateROI: (revenue: number, cost: number): number => {
    if (cost === 0) return revenue > 0 ? Infinity : 0;
    return ((revenue - cost) / cost) * 100;
  },

  /**
   * Format currency
   */
  formatCurrency: (amount: number): string => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  },

  /**
   * Format percentage
   */
  formatPercentage: (value: number): string => {
    return `${(value * 100).toFixed(2)}%`;
  },

  /**
   * Get campaign type icon
   */
  getCampaignTypeIcon: (type: string): string => {
    const icons = {
      'seasonal': '🌱',
      'weather_triggered': '⛈️',
      'database_reactivation': '🔄',
      'review_request': '⭐',
      'emergency_response': '🚨',
      'maintenance_reminder': '🔧',
      'custom': '📧'
    };
    return icons[type as keyof typeof icons] || '📧';
  }
};

/**
 * Default Export
 */
export default CampaignEngine;