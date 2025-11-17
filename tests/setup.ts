import { beforeAll, afterEach, afterAll, vi } from 'vitest'
import { cleanup } from '@testing-library/react'
import { setupServer } from 'msw/node'
import { HttpResponse, http } from 'msw'

// Mock server setup
export const server = setupServer(
  // GHL API mocks
  http.get('https://api.gohighlevel.com/v2/*', () => {
    return HttpResponse.json({
      success: true,
      data: []
    })
  }),
  
  // Assistable API mocks
  http.post('https://api.assistable.com/*', () => {
    return HttpResponse.json({
      success: true,
      assistantId: 'test-assistant-123'
    })
  }),
  
  // Weather API mocks
  http.get('https://api.weather.gov/*', () => {
    return HttpResponse.json({
      properties: {
        periods: [{
          temperature: 32,
          detailedForecast: 'Snow likely'
        }]
      }
    })
  })
)

// Test utilities
export const testConfig = {
  timeouts: {
    blueprint: 30000, // 30 seconds for blueprint analysis
    aiDeployment: 45 * 60 * 1000, // 45 minutes for AI deployment
    apiCall: 5000 // 5 seconds for API calls
  },
  benchmarks: {
    blueprintAnalysis: 30, // seconds
    closeRateTarget: 73, // percentage
    emergencyResponseTime: 60, // seconds
    campaignDeliveryTime: 300 // seconds (5 minutes)
  }
}

// Global test setup
beforeAll(() => {
  server.listen({ onUnhandledRequest: 'error' })
  
  // Mock timers for performance testing
  vi.useFakeTimers({
    shouldAdvanceTime: true,
    advanceTimeDelta: 100
  })
})

afterEach(() => {
  cleanup()
  server.resetHandlers()
  vi.clearAllMocks()
})

afterAll(() => {
  server.close()
  vi.useRealTimers()
})

// Performance measurement utilities
export const measurePerformance = async (
  name: string,
  fn: () => Promise<any>,
  maxDuration: number
) => {
  const start = performance.now()
  const result = await fn()
  const duration = performance.now() - start
  
  return {
    name,
    duration,
    passed: duration <= maxDuration,
    result
  }
}

// Test data generators
export const generateTestClient = (overrides = {}) => ({
  id: 'test-client-123',
  businessName: 'Test Plumbing Co',
  website: 'https://testplumbing.com',
  phone: '555-0123',
  email: 'test@plumbing.com',
  services: ['Emergency Repair', 'Installation', 'Maintenance'],
  ...overrides
})

export const generateTestCampaign = (overrides = {}) => ({
  id: 'test-campaign-123',
  name: 'Winter Emergency Campaign',
  triggers: ['temperature < 32', 'snow forecast'],
  channels: ['sms', 'email', 'voice'],
  expectedROI: 12.5,
  ...overrides
})

// Memory test helper
export const storeTestResult = async (key: string, data: any) => {
  const memoryKey = `juliet_team_test_results_${key}`
  // This would integrate with Claude-Flow memory
  console.log(`Storing test result: ${memoryKey}`, data)
}