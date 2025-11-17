import { describe, it, expect, beforeEach, vi } from 'vitest'
import { measurePerformance, testConfig, generateTestCampaign } from '../setup'

describe('Weather-Triggered Campaign Engine', () => {
  describe('Weather API Integration', () => {
    it('should fetch and parse weather data correctly', async () => {
      const weatherData = await fetchWeatherData('75001') // Dallas ZIP
      
      expect(weatherData).toHaveProperty('temperature')
      expect(weatherData).toHaveProperty('conditions')
      expect(weatherData).toHaveProperty('forecast')
      expect(weatherData.forecast).toHaveLength(7) // 7-day forecast
    })

    it('should trigger campaigns based on temperature thresholds', async () => {
      const campaign = generateTestCampaign({
        triggers: [
          { type: 'temperature', operator: '<', value: 32 },
          { type: 'condition', value: 'snow' }
        ]
      })
      
      const mockWeather = {
        temperature: 28,
        conditions: 'snow',
        forecast: []
      }
      
      const shouldTrigger = await evaluateTriggers(campaign.triggers, mockWeather)
      expect(shouldTrigger).toBe(true)
    })

    it('should handle multiple weather conditions', async () => {
      const conditions = [
        { weather: { temperature: 95, conditions: 'clear' }, expectedCampaign: 'ac_maintenance' },
        { weather: { temperature: 20, conditions: 'snow' }, expectedCampaign: 'frozen_pipes' },
        { weather: { temperature: 70, conditions: 'heavy rain' }, expectedCampaign: 'flood_prevention' },
        { weather: { temperature: 105, conditions: 'heat wave' }, expectedCampaign: 'emergency_cooling' }
      ]
      
      for (const condition of conditions) {
        const campaign = await selectCampaign(condition.weather)
        expect(campaign.type).toBe(condition.expectedCampaign)
      }
    })
  })

  describe('Campaign Delivery Performance', () => {
    it('should deliver campaigns within 5 minutes of trigger', async () => {
      const campaign = generateTestCampaign()
      const recipients = generateRecipients(1000)
      
      const result = await measurePerformance(
        'Campaign Delivery',
        async () => deliverCampaign(campaign, recipients),
        testConfig.benchmarks.campaignDeliveryTime * 1000
      )
      
      expect(result.passed).toBe(true)
      expect(result.result.delivered).toBe(1000)
      expect(result.result.failed).toBe(0)
    })

    it('should handle multi-channel delivery correctly', async () => {
      const channels = ['sms', 'email', 'voice']
      const campaign = generateTestCampaign({ channels })
      const recipient = {
        phone: '555-0123',
        email: 'test@example.com',
        preferences: { sms: true, email: true, voice: false }
      }
      
      const delivery = await deliverToRecipient(campaign, recipient)
      
      expect(delivery.sms.sent).toBe(true)
      expect(delivery.email.sent).toBe(true)
      expect(delivery.voice.sent).toBe(false) // Respects preferences
    })

    it('should sequence messages appropriately', async () => {
      const sequence = [
        { delay: 0, channel: 'sms', message: 'Initial alert' },
        { delay: 3600000, channel: 'email', message: 'Detailed information' }, // 1 hour
        { delay: 86400000, channel: 'sms', message: 'Follow-up offer' } // 24 hours
      ]
      
      const scheduled = await scheduleSequence(sequence)
      
      expect(scheduled).toHaveLength(3)
      expect(scheduled[0].scheduledTime).toBeLessThan(Date.now() + 1000)
      expect(scheduled[1].scheduledTime).toBeGreaterThan(Date.now() + 3500000)
      expect(scheduled[2].scheduledTime).toBeGreaterThan(Date.now() + 86000000)
    })
  })

  describe('ROI Tracking and Analytics', () => {
    it('should calculate campaign ROI accurately', async () => {
      const campaign = {
        id: 'winter-emergency-2024',
        cost: 500, // $500 campaign cost
        recipients: 1000,
        conversions: [
          { value: 450, source: 'sms' },
          { value: 1200, source: 'email' },
          { value: 750, source: 'sms' },
          { value: 2100, source: 'voice' },
          { value: 600, source: 'email' }
        ]
      }
      
      const roi = calculateROI(campaign)
      
      expect(roi.revenue).toBe(5100)
      expect(roi.profit).toBe(4600)
      expect(roi.percentage).toBe(920) // 920% ROI
      expect(roi.perRecipient).toBe(5.10)
    })

    it('should track conversion attribution correctly', async () => {
      const touchpoints = [
        { channel: 'sms', timestamp: new Date('2024-01-15T10:00:00') },
        { channel: 'email', timestamp: new Date('2024-01-15T14:00:00') },
        { channel: 'voice', timestamp: new Date('2024-01-15T16:00:00') }
      ]
      
      const conversion = {
        timestamp: new Date('2024-01-15T16:30:00'),
        value: 850
      }
      
      const attribution = await attributeConversion(conversion, touchpoints)
      
      expect(attribution.firstTouch).toBe('sms')
      expect(attribution.lastTouch).toBe('voice')
      expect(attribution.assisted).toContain('email')
      expect(attribution.timeToConversion).toBe(6.5) // hours
    })

    it('should generate performance reports', async () => {
      const campaigns = [
        { id: '1', roi: 450, conversions: 23 },
        { id: '2', roi: 780, conversions: 41 },
        { id: '3', roi: 320, conversions: 18 }
      ]
      
      const report = generatePerformanceReport(campaigns)
      
      expect(report.totalROI).toBe(516.67) // Average
      expect(report.totalConversions).toBe(82)
      expect(report.bestPerforming).toBe('2')
      expect(report.recommendations).toContain('Scale campaign 2')
    })
  })

  describe('Load Testing', () => {
    it('should handle 10,000 concurrent recipients', async () => {
      const campaign = generateTestCampaign()
      const recipients = generateRecipients(10000)
      
      const start = performance.now()
      const results = await deliverCampaign(campaign, recipients)
      const duration = performance.now() - start
      
      expect(results.delivered).toBeGreaterThan(9900) // 99% delivery rate
      expect(duration).toBeLessThan(300000) // 5 minutes
      expect(results.errors).toBeLessThan(100) // Less than 1% errors
    })

    it('should maintain performance under sustained load', async () => {
      const loadTest = async () => {
        const iterations = 10
        const results = []
        
        for (let i = 0; i < iterations; i++) {
          const campaign = generateTestCampaign({ id: `load-test-${i}` })
          const recipients = generateRecipients(1000)
          
          const result = await measurePerformance(
            `Iteration ${i + 1}`,
            async () => deliverCampaign(campaign, recipients),
            60000 // 1 minute per iteration
          )
          
          results.push(result)
        }
        
        return results
      }
      
      const results = await loadTest()
      
      results.forEach(result => {
        expect(result.passed).toBe(true)
      })
      
      // Performance should not degrade
      const firstDuration = results[0].duration
      const lastDuration = results[results.length - 1].duration
      expect(lastDuration).toBeLessThan(firstDuration * 1.2) // Max 20% degradation
    })
  })
})

// Helper functions
async function fetchWeatherData(zipCode: string) {
  // Simulate weather API call
  await new Promise(resolve => setTimeout(resolve, 100))
  
  return {
    temperature: Math.floor(Math.random() * 100),
    conditions: ['clear', 'rain', 'snow', 'cloudy'][Math.floor(Math.random() * 4)],
    forecast: Array(7).fill(null).map(() => ({
      temperature: Math.floor(Math.random() * 100),
      conditions: ['clear', 'rain', 'snow', 'cloudy'][Math.floor(Math.random() * 4)]
    }))
  }
}

async function evaluateTriggers(triggers: any[], weather: any) {
  for (const trigger of triggers) {
    if (trigger.type === 'temperature') {
      const condition = trigger.operator === '<' 
        ? weather.temperature < trigger.value
        : weather.temperature > trigger.value
      if (!condition) return false
    } else if (trigger.type === 'condition') {
      if (!weather.conditions.includes(trigger.value)) return false
    }
  }
  return true
}

async function selectCampaign(weather: any) {
  if (weather.temperature > 90) {
    return { type: weather.temperature > 100 ? 'emergency_cooling' : 'ac_maintenance' }
  } else if (weather.temperature < 32) {
    return { type: weather.conditions.includes('snow') ? 'frozen_pipes' : 'heating_check' }
  } else if (weather.conditions.includes('rain')) {
    return { type: 'flood_prevention' }
  }
  return { type: 'general_maintenance' }
}

function generateRecipients(count: number) {
  return Array(count).fill(null).map((_, i) => ({
    id: `recipient-${i}`,
    phone: `555-${String(i).padStart(4, '0')}`,
    email: `customer${i}@example.com`,
    preferences: {
      sms: Math.random() > 0.1,
      email: Math.random() > 0.2,
      voice: Math.random() > 0.7
    }
  }))
}

async function deliverCampaign(campaign: any, recipients: any[]) {
  // Simulate campaign delivery
  await new Promise(resolve => setTimeout(resolve, 100))
  
  const errors = Math.floor(recipients.length * 0.005) // 0.5% error rate
  
  return {
    delivered: recipients.length - errors,
    failed: errors,
    errors
  }
}

async function deliverToRecipient(campaign: any, recipient: any) {
  const delivery: any = {}
  
  for (const channel of campaign.channels) {
    delivery[channel] = {
      sent: recipient.preferences[channel] ?? false,
      timestamp: new Date()
    }
  }
  
  return delivery
}

async function scheduleSequence(sequence: any[]) {
  const now = Date.now()
  
  return sequence.map(step => ({
    ...step,
    scheduledTime: now + step.delay,
    status: 'scheduled'
  }))
}

function calculateROI(campaign: any) {
  const revenue = campaign.conversions.reduce((sum: number, c: any) => sum + c.value, 0)
  const profit = revenue - campaign.cost
  const percentage = (profit / campaign.cost) * 100
  
  return {
    revenue,
    profit,
    percentage,
    perRecipient: revenue / campaign.recipients
  }
}

async function attributeConversion(conversion: any, touchpoints: any[]) {
  const sortedTouchpoints = touchpoints.sort((a, b) => 
    a.timestamp.getTime() - b.timestamp.getTime()
  )
  
  const firstTouch = sortedTouchpoints[0].channel
  const lastTouch = sortedTouchpoints[sortedTouchpoints.length - 1].channel
  const assisted = sortedTouchpoints.slice(1, -1).map(t => t.channel)
  
  const timeToConversion = 
    (conversion.timestamp.getTime() - sortedTouchpoints[0].timestamp.getTime()) 
    / (1000 * 60 * 60) // Convert to hours
  
  return {
    firstTouch,
    lastTouch,
    assisted,
    timeToConversion
  }
}

function generatePerformanceReport(campaigns: any[]) {
  const totalROI = campaigns.reduce((sum, c) => sum + c.roi, 0) / campaigns.length
  const totalConversions = campaigns.reduce((sum, c) => sum + c.conversions, 0)
  const bestPerforming = campaigns.reduce((best, c) => 
    c.roi > best.roi ? c : best
  ).id
  
  return {
    totalROI,
    totalConversions,
    bestPerforming,
    recommendations: [`Scale campaign ${bestPerforming}`]
  }
}