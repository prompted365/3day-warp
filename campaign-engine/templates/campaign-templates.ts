/**
 * Campaign Templates
 * INDIA TEAM - Pre-built campaign templates for different industries
 */

import { Campaign, CampaignType, ChannelType, MessageTemplate } from '../core/types';

export const CAMPAIGN_TEMPLATES = {
  /**
   * Seasonal Campaign Templates
   */
  SEASONAL_HVAC_SUMMER: {
    name: 'Summer HVAC Maintenance',
    description: 'Pre-summer AC maintenance and tune-up campaign',
    type: CampaignType.SEASONAL,
    channels: [
      {
        type: ChannelType.EMAIL,
        enabled: true,
        template: {
          id: 'hvac_summer_email',
          subject: 'Beat the Heat! {{weather_temp}} Days Are Coming - Schedule Your AC Check',
          body: `{greeting}

Summer is almost here, and with temperatures expected to reach {{weather_temp}}, now is the perfect time to ensure your AC system is ready!

Our comprehensive summer maintenance includes:
✓ Complete system inspection
✓ Filter replacement
✓ Refrigerant level check
✓ Energy efficiency optimization

Don't wait until it's too late - {urgency}!

Book your appointment today and {random_benefit}.

Call us at {phone()} or click below to schedule:
[SCHEDULE NOW]

{social_proof}

Best regards,
The Team`,
          variables: [],
          callToAction: {
            text: 'Schedule Now',
            url: 'https://calendar.example.com/hvac-summer',
            trackingCode: 'summer_hvac_email'
          }
        },
        sequence: 1,
        delay: 0
      },
      {
        type: ChannelType.SMS,
        enabled: true,
        template: {
          id: 'hvac_summer_sms',
          body: `Hi {{first_name}}! 🌞 {{weather_temp}} weather is coming! Don't let your AC fail when you need it most. Book your pre-summer maintenance today: {{calendar_link}} Reply STOP to opt out.`,
          variables: []
        },
        sequence: 2,
        delay: 1440 // 24 hours
      }
    ],
    triggers: [
      {
        type: 'weather',
        conditions: [
          {
            field: 'temperature',
            operator: 'greater_than',
            value: 80,
            threshold: 3
          }
        ],
        priority: 8
      }
    ],
    revenue: {
      model: {
        type: 'percentage',
        baseValue: 300,
        sharePercentage: 35,
        industryMultiplier: 1.2,
        seasonalAdjustment: 1.4
      },
      attribution: {
        window: 30,
        method: 'linear',
        touchpoints: ['sms', 'email', 'phone']
      },
      estimates: {
        totalRevenue: 0,
        agencyShare: 0,
        conversionRate: 0.12,
        averageOrderValue: 300,
        lifetimeValue: 1500
      },
      actual: {
        totalRevenue: 0,
        agencyShare: 0,
        conversions: 0,
        orders: 0,
        updatedAt: new Date()
      }
    }
  },

  /**
   * Weather-Triggered Templates
   */
  WEATHER_EMERGENCY_HVAC: {
    name: 'Emergency HVAC - Extreme Heat',
    description: 'Emergency service campaign for extreme heat conditions',
    type: CampaignType.WEATHER_TRIGGERED,
    channels: [
      {
        type: ChannelType.SMS,
        enabled: true,
        template: {
          id: 'hvac_emergency_sms',
          body: `🚨 HEAT EMERGENCY: {{weather_temp}} degrees! AC not working? We can help {emergency_time}. Emergency service available 24/7. Call now: {{phone}} or reply YES for immediate callback.`,
          variables: []
        },
        sequence: 1,
        delay: 0
      },
      {
        type: ChannelType.PHONE,
        enabled: true,
        template: {
          id: 'hvac_emergency_call',
          body: `Hello {{first_name}}, this is an emergency weather alert. With current temperatures at {{weather_temp}}, if you're experiencing AC problems, we have emergency technicians available {emergency_time}. Press 1 to schedule immediate service or 2 to speak with a technician.`,
          variables: []
        },
        sequence: 2,
        delay: 30
      }
    ],
    triggers: [
      {
        type: 'temperature',
        conditions: [
          {
            field: 'temperature',
            operator: 'greater_than',
            value: 105,
            threshold: 1
          }
        ],
        priority: 10
      }
    ],
    revenue: {
      model: {
        type: 'fixed',
        baseValue: 450,
        sharePercentage: 35,
        industryMultiplier: 1.0,
        seasonalAdjustment: 1.8
      },
      attribution: {
        window: 24,
        method: 'last_touch',
        touchpoints: ['sms', 'phone']
      },
      estimates: {
        totalRevenue: 0,
        agencyShare: 0,
        conversionRate: 0.25,
        averageOrderValue: 450,
        lifetimeValue: 2000
      },
      actual: {
        totalRevenue: 0,
        agencyShare: 0,
        conversions: 0,
        orders: 0,
        updatedAt: new Date()
      }
    }
  },

  /**
   * Database Reactivation Templates
   */
  REACTIVATION_GENERAL: {
    name: 'Customer Reactivation',
    description: 'Re-engage inactive customers with special offers',
    type: CampaignType.DATABASE_REACTIVATION,
    channels: [
      {
        type: ChannelType.EMAIL,
        enabled: true,
        template: {
          id: 'reactivation_email',
          subject: 'We Miss You, {{first_name}}! Special Offer Inside',
          body: `Dear {{first_name}},

We noticed it's been a while since your last service with us. We'd love to welcome you back with a special offer!

🎉 LIMITED TIME OFFER: 25% OFF your next service

Whether you need:
• Regular maintenance
• Emergency repairs
• System upgrades
• Seasonal preparation

Our team is ready to help you {random_benefit}.

This offer expires in 7 days - don't miss out!

{social_proof}

Ready to schedule? Click below:
[CLAIM OFFER]

Best regards,
Your Service Team`,
          variables: [],
          callToAction: {
            text: 'Claim Offer',
            url: 'https://booking.example.com/reactivation',
            trackingCode: 'reactivation_email'
          }
        },
        sequence: 1,
        delay: 0
      },
      {
        type: ChannelType.SMS,
        enabled: true,
        template: {
          id: 'reactivation_sms',
          body: `Hi {{first_name}}! We miss you! 🎉 Get 25% OFF your next service. Book now: {{booking_link}} Expires in 7 days. Reply STOP to opt out.`,
          variables: []
        },
        sequence: 2,
        delay: 4320 // 72 hours
      }
    ],
    triggers: [
      {
        type: 'scheduled',
        conditions: [
          {
            field: 'last_service_date',
            operator: 'less_than',
            value: 90 // days ago
          }
        ],
        priority: 6
      }
    ],
    revenue: {
      model: {
        type: 'percentage',
        baseValue: 250,
        sharePercentage: 35,
        industryMultiplier: 1.0,
        seasonalAdjustment: 1.0
      },
      attribution: {
        window: 14,
        method: 'linear',
        touchpoints: ['email', 'sms']
      },
      estimates: {
        totalRevenue: 0,
        agencyShare: 0,
        conversionRate: 0.08,
        averageOrderValue: 250,
        lifetimeValue: 1200
      },
      actual: {
        totalRevenue: 0,
        agencyShare: 0,
        conversions: 0,
        orders: 0,
        updatedAt: new Date()
      }
    }
  },

  /**
   * Review Request Templates
   */
  REVIEW_REQUEST: {
    name: 'Review Request Follow-up',
    description: 'Request reviews from satisfied customers',
    type: CampaignType.REVIEW_REQUEST,
    channels: [
      {
        type: ChannelType.EMAIL,
        enabled: true,
        template: {
          id: 'review_request_email',
          subject: 'How was your experience with us?',
          body: `Hi {{first_name}},

Thank you for choosing us for your recent {{service_type}} service! We hope everything is working perfectly.

Your feedback means the world to us and helps other customers in {{service_area}} find quality service.

If you were satisfied with our work, would you mind taking 2 minutes to leave us a review?

⭐ Leave a Google Review: [GOOGLE REVIEW]
⭐ Leave a Yelp Review: [YELP REVIEW]

If there was anything we could have done better, please reply to this email and let us know. We're always looking to improve!

Thank you again for your business!

Best regards,
The Team`,
          variables: [],
          callToAction: {
            text: 'Leave Review',
            url: 'https://reviews.example.com/google',
            trackingCode: 'review_request_email'
          }
        },
        sequence: 1,
        delay: 0
      },
      {
        type: ChannelType.SMS,
        enabled: true,
        template: {
          id: 'review_request_sms',
          body: `Hi {{first_name}}! Thanks for choosing us! 😊 If you were happy with our service, would you mind leaving a quick review? {{review_link}} Thanks! Reply STOP to opt out.`,
          variables: []
        },
        sequence: 2,
        delay: 10080 // 7 days
      }
    ],
    triggers: [
      {
        type: 'event',
        conditions: [
          {
            field: 'service_completed',
            operator: 'equals',
            value: true
          }
        ],
        priority: 4
      }
    ],
    revenue: {
      model: {
        type: 'fixed',
        baseValue: 0, // No direct revenue
        sharePercentage: 35,
        industryMultiplier: 1.0,
        seasonalAdjustment: 1.0
      },
      attribution: {
        window: 30,
        method: 'first_touch',
        touchpoints: ['email', 'sms']
      },
      estimates: {
        totalRevenue: 0,
        agencyShare: 0,
        conversionRate: 0.15,
        averageOrderValue: 0,
        lifetimeValue: 500 // Indirect value from reputation
      },
      actual: {
        totalRevenue: 0,
        agencyShare: 0,
        conversions: 0,
        orders: 0,
        updatedAt: new Date()
      }
    }
  },

  /**
   * Maintenance Reminder Templates
   */
  MAINTENANCE_REMINDER: {
    name: 'Maintenance Reminder',
    description: 'Regular maintenance scheduling reminders',
    type: CampaignType.MAINTENANCE_REMINDER,
    channels: [
      {
        type: ChannelType.EMAIL,
        enabled: true,
        template: {
          id: 'maintenance_reminder_email',
          subject: 'Time for Your {{season_service}} - Schedule Today!',
          body: `{greeting}

It's time for your regular {{season_service}}! Based on your service history, your system is due for maintenance.

Regular maintenance helps you:
• Prevent costly breakdowns
• Improve energy efficiency
• Extend equipment life
• Maintain warranty coverage

Our {{season}} maintenance special includes:
✓ Complete system inspection
✓ Filter replacement
✓ Performance optimization
✓ Safety check

Don't wait - {urgency}! Early scheduling ensures:
• Your preferred time slot
• Best technician availability
• Seasonal preparation

Schedule your appointment today:
[SCHEDULE NOW]

Questions? Call us at {phone()}

{social_proof}

Best regards,
Your Service Team`,
          variables: [],
          callToAction: {
            text: 'Schedule Now',
            url: 'https://calendar.example.com/maintenance',
            trackingCode: 'maintenance_reminder_email'
          }
        },
        sequence: 1,
        delay: 0
      },
      {
        type: ChannelType.SMS,
        enabled: true,
        template: {
          id: 'maintenance_reminder_sms',
          body: `Hi {{first_name}}! 🔧 Time for your {{season_service}}! Book online: {{booking_link}} or call {{phone}}. Early bird gets best slots! Reply STOP to opt out.`,
          variables: []
        },
        sequence: 2,
        delay: 2880 // 48 hours
      }
    ],
    triggers: [
      {
        type: 'scheduled',
        conditions: [
          {
            field: 'last_maintenance_date',
            operator: 'less_than',
            value: 180 // days ago
          }
        ],
        priority: 5
      }
    ],
    revenue: {
      model: {
        type: 'percentage',
        baseValue: 200,
        sharePercentage: 35,
        industryMultiplier: 1.0,
        seasonalAdjustment: 1.1
      },
      attribution: {
        window: 21,
        method: 'linear',
        touchpoints: ['email', 'sms']
      },
      estimates: {
        totalRevenue: 0,
        agencyShare: 0,
        conversionRate: 0.18,
        averageOrderValue: 200,
        lifetimeValue: 1000
      },
      actual: {
        totalRevenue: 0,
        agencyShare: 0,
        conversions: 0,
        orders: 0,
        updatedAt: new Date()
      }
    }
  },

  /**
   * Emergency Response Templates
   */
  EMERGENCY_RESPONSE: {
    name: 'Emergency Response',
    description: 'Immediate response for emergency situations',
    type: CampaignType.EMERGENCY_RESPONSE,
    channels: [
      {
        type: ChannelType.SMS,
        enabled: true,
        template: {
          id: 'emergency_response_sms',
          body: `🚨 EMERGENCY ALERT: {{emergency_type}} detected in {{service_area}}! If you're experiencing issues, we have technicians ready to respond {emergency_time}. Call NOW: {{phone}} or reply YES for immediate callback.`,
          variables: []
        },
        sequence: 1,
        delay: 0
      },
      {
        type: ChannelType.PHONE,
        enabled: true,
        template: {
          id: 'emergency_response_call',
          body: `This is an emergency service alert. We've detected {{emergency_type}} conditions in your area. If you're experiencing system problems, we have emergency technicians available {emergency_time}. Press 1 for immediate service or 2 for more information.`,
          variables: []
        },
        sequence: 2,
        delay: 15
      }
    ],
    triggers: [
      {
        type: 'system_alert',
        conditions: [
          {
            field: 'alert_type',
            operator: 'equals',
            value: 'emergency'
          }
        ],
        priority: 10
      }
    ],
    revenue: {
      model: {
        type: 'fixed',
        baseValue: 350,
        sharePercentage: 35,
        industryMultiplier: 1.0,
        seasonalAdjustment: 1.5
      },
      attribution: {
        window: 12,
        method: 'last_touch',
        touchpoints: ['sms', 'phone']
      },
      estimates: {
        totalRevenue: 0,
        agencyShare: 0,
        conversionRate: 0.30,
        averageOrderValue: 350,
        lifetimeValue: 1800
      },
      actual: {
        totalRevenue: 0,
        agencyShare: 0,
        conversions: 0,
        orders: 0,
        updatedAt: new Date()
      }
    }
  }
};

/**
 * Industry-specific template customizations
 */
export const INDUSTRY_CUSTOMIZATIONS = {
  hvac: {
    serviceTypes: ['AC repair', 'heating service', 'maintenance', 'installation'],
    seasonalServices: {
      spring: 'spring tune-up',
      summer: 'AC maintenance',
      fall: 'heating system check',
      winter: 'emergency heating service'
    },
    emergencyThresholds: {
      temperature: { high: 105, low: 25 },
      humidity: { high: 80 }
    }
  },
  plumbing: {
    serviceTypes: ['pipe repair', 'drain cleaning', 'water heater', 'installation'],
    seasonalServices: {
      spring: 'spring plumbing check',
      summer: 'irrigation service',
      fall: 'winterization',
      winter: 'freeze protection'
    },
    emergencyThresholds: {
      temperature: { low: 32 }
    }
  },
  electrical: {
    serviceTypes: ['electrical repair', 'panel upgrade', 'outlet installation', 'safety check'],
    seasonalServices: {
      spring: 'electrical safety check',
      summer: 'cooling system electrical',
      fall: 'heating system electrical',
      winter: 'electrical safety'
    },
    emergencyThresholds: {
      power_outage: true
    }
  }
};

/**
 * Get templates for specific industry
 */
export function getTemplatesForIndustry(industry: string): any {
  const customizations = INDUSTRY_CUSTOMIZATIONS[industry as keyof typeof INDUSTRY_CUSTOMIZATIONS];
  
  if (!customizations) {
    return CAMPAIGN_TEMPLATES;
  }

  // Apply industry-specific customizations
  const customizedTemplates = { ...CAMPAIGN_TEMPLATES };
  
  // Customize templates based on industry
  for (const [key, template] of Object.entries(customizedTemplates)) {
    // Update service types, thresholds, etc.
    // This would include more sophisticated customization logic
  }

  return customizedTemplates;
}

/**
 * Get template by ID
 */
export function getTemplateById(id: string): any {
  return Object.values(CAMPAIGN_TEMPLATES).find(template => template.name === id);
}

/**
 * Get templates by type
 */
export function getTemplatesByType(type: CampaignType): any[] {
  return Object.values(CAMPAIGN_TEMPLATES).filter(template => template.type === type);
}