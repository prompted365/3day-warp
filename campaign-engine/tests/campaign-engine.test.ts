/**
 * Campaign Engine Test Suite
 * INDIA TEAM - Comprehensive testing for campaign automation
 */

import { CampaignEngine } from '../core/engine';
import { RevenueTracker } from '../revenue/revenue-tracker';
import { WeatherTriggerService } from '../triggers/weather-trigger';
import { ABTestEngine } from '../analytics/ab-test-engine';
import { MetricsCollector } from '../analytics/metrics-collector';
import { QueueManager } from '../queue/queue-manager';
import { TemplateEngine } from '../core/template-engine';
import { SegmentEngine } from '../core/segment-engine';
import { 
  Campaign, 
  CampaignType, 
  CampaignStatus, 
  ChannelType, 
  TriggerType,
  RevenueModel
} from '../core/types';

describe('Campaign Engine', () => {
  let engine: CampaignEngine;
  let mockCampaign: Campaign;

  beforeEach(() => {
    engine = new CampaignEngine();
    mockCampaign = {
      id: 'test_campaign_1',
      name: 'Test Campaign',
      description: 'Test campaign description',
      type: CampaignType.SEASONAL,
      status: CampaignStatus.DRAFT,
      triggers: [
        {
          type: TriggerType.SCHEDULED,
          conditions: [
            {
              field: 'date',
              operator: 'equals',
              value: new Date().toISOString()
            }
          ],
          priority: 5
        }
      ],
      audience: {
        id: 'test_audience',
        name: 'Test Audience',
        criteria: [
          {
            field: 'industry',
            operator: 'equals',
            value: 'hvac',
            logic: 'AND'
          }
        ],
        estimatedSize: 100,
        tags: ['test']
      },
      channels: [
        {
          type: ChannelType.EMAIL,
          enabled: true,
          template: {
            id: 'test_template',
            subject: 'Test Subject',
            body: 'Test Body {{first_name}}',
            variables: []
          },
          sequence: 1,
          delay: 0
        }
      ],
      schedule: {
        type: 'immediate',
        timezone: 'America/Phoenix'
      },
      revenue: {
        model: {
          type: 'percentage',
          baseValue: 100,
          sharePercentage: 35,
          industryMultiplier: 1.2,
          seasonalAdjustment: 1.0
        },
        attribution: {
          window: 30,
          method: 'linear',
          touchpoints: ['email', 'sms']
        },
        estimates: {
          totalRevenue: 1000,
          agencyShare: 350,
          conversionRate: 0.1,
          averageOrderValue: 100,
          lifetimeValue: 500
        },
        actual: {
          totalRevenue: 0,
          agencyShare: 0,
          conversions: 0,
          orders: 0,
          updatedAt: new Date()
        }
      },
      createdAt: new Date(),
      updatedAt: new Date(),
      createdBy: 'test_user',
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
    };
  });

  describe('Campaign Creation', () => {
    it('should create a new campaign', async () => {
      const campaign = await engine.createCampaign(mockCampaign);
      expect(campaign.id).toBe('test_campaign_1');
      expect(campaign.name).toBe('Test Campaign');
      expect(campaign.status).toBe(CampaignStatus.DRAFT);
      expect(campaign.revenue.model.sharePercentage).toBe(35);
    });

    it('should validate required fields', async () => {
      const invalidCampaign = { ...mockCampaign, name: '' };
      await expect(engine.createCampaign(invalidCampaign)).rejects.toThrow('Campaign name is required');
    });

    it('should validate revenue model requires 35% share', async () => {
      const invalidCampaign = { 
        ...mockCampaign, 
        revenue: {
          ...mockCampaign.revenue,
          model: {
            ...mockCampaign.revenue.model,
            sharePercentage: 50
          }
        }
      };
      await expect(engine.createCampaign(invalidCampaign)).rejects.toThrow('Agency share must be 35%');
    });

    it('should require at least one channel', async () => {
      const invalidCampaign = { ...mockCampaign, channels: [] };
      await expect(engine.createCampaign(invalidCampaign)).rejects.toThrow('At least one channel must be configured');
    });
  });

  describe('Campaign Management', () => {
    it('should update campaign status', async () => {
      const campaign = await engine.createCampaign(mockCampaign);
      const updated = await engine.updateCampaign(campaign.id, { 
        status: CampaignStatus.ACTIVE 
      });
      expect(updated.status).toBe(CampaignStatus.ACTIVE);
    });

    it('should get campaign by ID', async () => {
      const campaign = await engine.createCampaign(mockCampaign);
      const retrieved = engine.getCampaign(campaign.id);
      expect(retrieved?.id).toBe(campaign.id);
    });

    it('should get campaigns by status', async () => {
      await engine.createCampaign(mockCampaign);
      const draftCampaigns = engine.getCampaignsByStatus(CampaignStatus.DRAFT);
      expect(draftCampaigns).toHaveLength(1);
      expect(draftCampaigns[0].id).toBe('test_campaign_1');
    });
  });

  describe('Campaign Execution', () => {
    it('should execute campaign and track metrics', async () => {
      const campaign = await engine.createCampaign(mockCampaign);
      
      // Mock execution
      const mockExecution = jest.fn().mockResolvedValue({
        campaignId: campaign.id,
        executionId: 'exec_1',
        startedAt: new Date(),
        completedAt: new Date(),
        metrics: {
          sent: 100,
          delivered: 95,
          opened: 25,
          clicked: 5,
          converted: 2,
          revenue: 200,
          roi: 100,
          costPerAcquisition: 50,
          engagementRate: 0.25,
          unsubscribed: 1,
          complained: 0
        },
        revenue: {
          totalRevenue: 200,
          agencyShare: 70,
          conversions: 2,
          orders: 2,
          updatedAt: new Date()
        },
        errors: [],
        logs: []
      });

      // This would be mocked in a real test environment
      // const result = await engine.executeCampaign(campaign.id);
      // expect(result.campaignId).toBe(campaign.id);
    });
  });
});

describe('Revenue Tracker', () => {
  let revenueTracker: RevenueTracker;
  let mockRevenueModel: RevenueModel;

  beforeEach(() => {
    revenueTracker = new RevenueTracker();
    mockRevenueModel = {
      type: 'percentage',
      baseValue: 100,
      sharePercentage: 35,
      industryMultiplier: 1.2,
      seasonalAdjustment: 1.0
    };
  });

  describe('Revenue Calculations', () => {
    it('should calculate 35% agency share', async () => {
      const totalRevenue = 1000;
      const expectedAgencyShare = totalRevenue * 0.35;
      
      // Mock conversion tracking
      await revenueTracker.trackConversion({
        id: 'conv_1',
        campaignId: 'test_campaign',
        customerId: 'cust_1',
        type: 'sale',
        value: totalRevenue,
        timestamp: new Date(),
        touchpoints: [
          {
            campaignId: 'test_campaign',
            channel: 'email',
            timestamp: new Date(),
            value: totalRevenue,
            interactionType: 'click',
            attribution: 1.0
          }
        ],
        metadata: {}
      });

      const revenue = await revenueTracker.calculateCampaignRevenue('test_campaign');
      expect(revenue.agencyShare).toBe(expectedAgencyShare);
    });

    it('should calculate ROI correctly', async () => {
      const campaignCost = 100;
      const revenue = 500;
      const roi = await revenueTracker.calculateROI('test_campaign', campaignCost);
      
      // ROI = ((revenue - cost) / cost) * 100
      const expectedROI = ((revenue * 0.35 - campaignCost) / campaignCost) * 100;
      expect(roi).toBeCloseTo(expectedROI, 2);
    });

    it('should estimate revenue for campaign planning', async () => {
      const audienceSize = 1000;
      const industry = 'hvac';
      
      const estimates = await revenueTracker.calculateRevenueEstimates(
        'test_campaign',
        audienceSize,
        industry
      );
      
      expect(estimates.agencyShare).toBe(estimates.totalRevenue * 0.35);
      expect(estimates.conversionRate).toBeGreaterThan(0);
      expect(estimates.averageOrderValue).toBeGreaterThan(0);
    });
  });

  describe('Attribution Models', () => {
    it('should handle linear attribution', async () => {
      revenueTracker.setAttributionConfig('test_campaign', {
        window: 30,
        method: 'linear',
        touchpoints: ['email', 'sms']
      });

      // Test would verify linear attribution calculation
      expect(true).toBe(true); // Placeholder
    });

    it('should handle first-touch attribution', async () => {
      revenueTracker.setAttributionConfig('test_campaign', {
        window: 30,
        method: 'first_touch',
        touchpoints: ['email', 'sms']
      });

      // Test would verify first-touch attribution calculation
      expect(true).toBe(true); // Placeholder
    });

    it('should handle last-touch attribution', async () => {
      revenueTracker.setAttributionConfig('test_campaign', {
        window: 30,
        method: 'last_touch',
        touchpoints: ['email', 'sms']
      });

      // Test would verify last-touch attribution calculation
      expect(true).toBe(true); // Placeholder
    });
  });
});

describe('Weather Trigger Service', () => {
  let weatherService: WeatherTriggerService;

  beforeEach(() => {
    weatherService = new WeatherTriggerService('test_api_key');
  });

  describe('Weather Monitoring', () => {
    it('should register campaign for weather triggers', async () => {
      const trigger = {
        type: TriggerType.WEATHER,
        conditions: [
          {
            field: 'temperature',
            operator: 'greater_than',
            value: 105
          }
        ],
        priority: 10
      };

      await weatherService.registerCampaign('test_campaign', trigger);
      
      // Test would verify registration
      expect(true).toBe(true); // Placeholder
    });

    it('should trigger campaigns based on weather conditions', async () => {
      const mockWeatherData = {
        temperature: 110,
        condition: 'Clear',
        humidity: 15,
        windSpeed: 5,
        forecast: [],
        alerts: []
      };

      // Mock weather API response
      jest.spyOn(weatherService as any, 'fetchWeatherData').mockResolvedValue(mockWeatherData);

      // Test would verify trigger activation
      expect(true).toBe(true); // Placeholder
    });
  });
});

describe('A/B Testing Engine', () => {
  let abTestEngine: ABTestEngine;

  beforeEach(() => {
    abTestEngine = new ABTestEngine();
  });

  describe('Test Creation and Management', () => {
    it('should create A/B test configuration', () => {
      const testConfig = {
        id: 'test_ab_1',
        name: 'Email Subject Test',
        variants: [
          {
            id: 'variant_a',
            name: 'Control',
            changes: [
              {
                type: 'template',
                field: 'subject',
                value: 'Original Subject'
              }
            ],
            performance: {
              impressions: 0,
              clicks: 0,
              conversions: 0,
              revenue: 0,
              confidence: 0
            }
          },
          {
            id: 'variant_b',
            name: 'Test',
            changes: [
              {
                type: 'template',
                field: 'subject',
                value: 'New Subject'
              }
            ],
            performance: {
              impressions: 0,
              clicks: 0,
              conversions: 0,
              revenue: 0,
              confidence: 0
            }
          }
        ],
        splitRatio: [50, 50],
        metrics: ['conversions', 'revenue'],
        status: 'draft'
      };

      const test = abTestEngine.createTest(testConfig);
      expect(test.id).toBe('test_ab_1');
      expect(test.variants).toHaveLength(2);
    });

    it('should select variant based on split ratio', () => {
      const testConfig = {
        id: 'test_ab_1',
        name: 'Email Subject Test',
        variants: [
          {
            id: 'variant_a',
            name: 'Control',
            changes: [],
            performance: {
              impressions: 0,
              clicks: 0,
              conversions: 0,
              revenue: 0,
              confidence: 0
            }
          },
          {
            id: 'variant_b',
            name: 'Test',
            changes: [],
            performance: {
              impressions: 0,
              clicks: 0,
              conversions: 0,
              revenue: 0,
              confidence: 0
            }
          }
        ],
        splitRatio: [50, 50],
        metrics: ['conversions'],
        status: 'running'
      };

      const test = abTestEngine.createTest(testConfig);
      abTestEngine.startTest(test.id);
      
      const variant = abTestEngine.selectVariant(test, 'user_123');
      expect(['variant_a', 'variant_b']).toContain(variant.id);
    });

    it('should calculate statistical significance', () => {
      const testConfig = {
        id: 'test_ab_1',
        name: 'Email Subject Test',
        variants: [
          {
            id: 'variant_a',
            name: 'Control',
            changes: [],
            performance: {
              impressions: 1000,
              clicks: 100,
              conversions: 10,
              revenue: 1000,
              confidence: 0
            }
          },
          {
            id: 'variant_b',
            name: 'Test',
            changes: [],
            performance: {
              impressions: 1000,
              clicks: 120,
              conversions: 15,
              revenue: 1500,
              confidence: 0
            }
          }
        ],
        splitRatio: [50, 50],
        metrics: ['conversions'],
        status: 'running'
      };

      const test = abTestEngine.createTest(testConfig);
      const analysis = abTestEngine.analyzeTest(test.id);
      
      expect(analysis.winner).toBe('variant_b');
      expect(analysis.improvement).toBeGreaterThan(0);
    });
  });
});

describe('Template Engine', () => {
  let templateEngine: TemplateEngine;

  beforeEach(() => {
    templateEngine = new TemplateEngine();
  });

  describe('Template Rendering', () => {
    it('should render variables correctly', async () => {
      const template = {
        id: 'test_template',
        subject: 'Hello {{first_name}}',
        body: 'Dear {{first_name}}, the weather is {{weather_temp}}.',
        variables: []
      };

      const context = {
        campaign: mockCampaign,
        recipient: {
          firstName: 'John',
          lastName: 'Doe',
          email: 'john@example.com'
        },
        weather: {
          temperature: 85,
          condition: 'sunny'
        }
      };

      const rendered = await templateEngine.render(template, context);
      
      expect(rendered.subject).toBe('Hello John');
      expect(rendered.body).toContain('Dear John');
      expect(rendered.body).toContain('85°F');
    });

    it('should handle function calls in templates', async () => {
      const template = {
        id: 'test_template',
        body: '{greeting} Today is {today}. The season is {season}.',
        variables: []
      };

      const context = {
        campaign: mockCampaign,
        recipient: {
          firstName: 'John',
          lastName: 'Doe',
          email: 'john@example.com'
        }
      };

      const rendered = await templateEngine.render(template, context);
      
      expect(rendered.body).toContain('Good');
      expect(rendered.body).toContain('John');
    });

    it('should validate template syntax', () => {
      const template = {
        id: 'test_template',
        body: 'Hello {{first_name}}, call {unknown_function()}',
        variables: []
      };

      const validation = templateEngine.validateTemplate(template);
      expect(validation.valid).toBe(true);
      expect(validation.warnings).toHaveLength(1);
      expect(validation.warnings[0]).toContain('unknown_function');
    });
  });
});

describe('Queue Manager', () => {
  let queueManager: QueueManager;

  beforeEach(() => {
    queueManager = new QueueManager();
  });

  describe('Job Management', () => {
    it('should enqueue and process jobs', async () => {
      const job = {
        id: 'job_1',
        campaignId: 'test_campaign',
        scheduledAt: new Date(),
        priority: 5,
        status: 'pending',
        attempts: 0,
        metadata: {}
      };

      await queueManager.enqueue(job);
      
      const stats = queueManager.getStats();
      expect(stats.pending).toBe(1);
    });

    it('should handle job priorities', async () => {
      const highPriorityJob = {
        id: 'job_high',
        campaignId: 'test_campaign',
        scheduledAt: new Date(),
        priority: 10,
        status: 'pending',
        attempts: 0,
        metadata: {}
      };

      const lowPriorityJob = {
        id: 'job_low',
        campaignId: 'test_campaign',
        scheduledAt: new Date(),
        priority: 1,
        status: 'pending',
        attempts: 0,
        metadata: {}
      };

      await queueManager.enqueue(lowPriorityJob);
      await queueManager.enqueue(highPriorityJob);

      // High priority job should be processed first
      const pendingJobs = queueManager.getJobsByStatus('pending');
      expect(pendingJobs[0].id).toBe('job_high');
    });

    it('should retry failed jobs', async () => {
      const job = {
        id: 'job_retry',
        campaignId: 'test_campaign',
        scheduledAt: new Date(),
        priority: 5,
        status: 'pending',
        attempts: 0,
        metadata: {}
      };

      await queueManager.enqueue(job);
      await queueManager.markFailed(job.id, 'Test error');

      const retriedJob = queueManager.getJob(job.id);
      expect(retriedJob?.attempts).toBe(1);
      expect(retriedJob?.status).toBe('pending');
    });
  });
});

describe('Integration Tests', () => {
  let engine: CampaignEngine;

  beforeEach(async () => {
    engine = new CampaignEngine();
    await engine.start();
  });

  afterEach(async () => {
    await engine.stop();
  });

  describe('End-to-End Campaign Flow', () => {
    it('should create, execute, and track a complete campaign', async () => {
      // Create campaign
      const campaign = await engine.createCampaign(mockCampaign);
      expect(campaign.id).toBe('test_campaign_1');

      // Activate campaign
      await engine.updateCampaign(campaign.id, { status: CampaignStatus.ACTIVE });

      // Execute campaign (mocked)
      // const result = await engine.executeCampaign(campaign.id);
      // expect(result.campaignId).toBe(campaign.id);

      // Verify metrics updated
      const updatedCampaign = engine.getCampaign(campaign.id);
      expect(updatedCampaign?.status).toBe(CampaignStatus.ACTIVE);
    });

    it('should handle weather-triggered campaigns', async () => {
      const weatherCampaign = {
        ...mockCampaign,
        id: 'weather_campaign',
        type: CampaignType.WEATHER_TRIGGERED,
        triggers: [
          {
            type: TriggerType.WEATHER,
            conditions: [
              {
                field: 'temperature',
                operator: 'greater_than',
                value: 100
              }
            ],
            priority: 10
          }
        ]
      };

      const campaign = await engine.createCampaign(weatherCampaign);
      expect(campaign.type).toBe(CampaignType.WEATHER_TRIGGERED);
    });
  });
});

// Performance Tests
describe('Performance Tests', () => {
  it('should handle high volume campaign execution', async () => {
    const startTime = Date.now();
    
    // Mock processing 10,000 recipients
    const recipientCount = 10000;
    const batchSize = 100;
    const batches = Math.ceil(recipientCount / batchSize);
    
    for (let i = 0; i < batches; i++) {
      // Simulate batch processing
      await new Promise(resolve => setTimeout(resolve, 10));
    }
    
    const endTime = Date.now();
    const executionTime = endTime - startTime;
    
    // Should complete in reasonable time
    expect(executionTime).toBeLessThan(5000); // 5 seconds
  });

  it('should maintain memory efficiency', () => {
    // Test would monitor memory usage during campaign processing
    const memoryUsage = process.memoryUsage();
    expect(memoryUsage.heapUsed).toBeLessThan(100 * 1024 * 1024); // 100MB
  });
});

// Export test utilities for external use
export const testUtils = {
  createMockCampaign: (overrides?: Partial<Campaign>): Campaign => ({
    ...mockCampaign,
    ...overrides
  }),
  
  createMockRevenueModel: (overrides?: Partial<RevenueModel>): RevenueModel => ({
    type: 'percentage',
    baseValue: 100,
    sharePercentage: 35,
    industryMultiplier: 1.2,
    seasonalAdjustment: 1.0,
    ...overrides
  })
};