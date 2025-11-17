import { describe, it, expect, beforeEach, vi } from 'vitest'
import { measurePerformance, testConfig, generateTestClient } from '../setup'
import { BlueprintEngine } from '@blueprint/blueprint_engine'
import { ServiceAnalyzer } from '@blueprint/analyzers/service_analyzer'
import { EmergencyAnalyzer } from '@blueprint/analyzers/emergency_analyzer'
import { PricingAnalyzer } from '@blueprint/analyzers/pricing_analyzer'

describe('Blueprint Analysis - 30 Second Validation', () => {
  let blueprintEngine: BlueprintEngine
  
  beforeEach(() => {
    blueprintEngine = new BlueprintEngine()
  })

  it('should complete full blueprint analysis within 30 seconds', async () => {
    const testClient = generateTestClient({
      website: 'https://example-plumbing.com'
    })
    
    const result = await measurePerformance(
      'Full Blueprint Analysis',
      async () => blueprintEngine.analyze(testClient.website),
      testConfig.benchmarks.blueprintAnalysis * 1000
    )
    
    expect(result.passed).toBe(true)
    expect(result.duration).toBeLessThan(30000)
    expect(result.result).toHaveProperty('services')
    expect(result.result).toHaveProperty('emergencyServices')
    expect(result.result).toHaveProperty('pricing')
    expect(result.result).toHaveProperty('confidence')
  })

  describe('Service Extraction Accuracy', () => {
    it('should identify all major service categories', async () => {
      const analyzer = new ServiceAnalyzer()
      const mockContent = `
        Our Services:
        - 24/7 Emergency Plumbing
        - Water Heater Installation & Repair
        - Drain Cleaning
        - Leak Detection
        - Bathroom Remodeling
        - Commercial Plumbing Services
      `
      
      const services = await analyzer.analyze(mockContent)
      
      expect(services).toContain('emergency')
      expect(services).toContain('water_heater')
      expect(services).toContain('drain_cleaning')
      expect(services).toContain('leak_detection')
      expect(services).toContain('remodeling')
      expect(services).toContain('commercial')
    })

    it('should extract emergency service details accurately', async () => {
      const analyzer = new EmergencyAnalyzer()
      const mockContent = `
        24/7 Emergency Service Available
        Call us anytime at 555-HELP
        Response time: Within 1 hour
        Emergency rates apply after hours
      `
      
      const emergency = await analyzer.analyze(mockContent)
      
      expect(emergency.available).toBe(true)
      expect(emergency.phone).toBe('555-HELP')
      expect(emergency.responseTime).toBe('1 hour')
      expect(emergency.hasAfterHoursRates).toBe(true)
    })
  })

  describe('73% Close Rate Optimization', () => {
    it('should generate conversation flows optimized for high close rates', async () => {
      const blueprint = await blueprintEngine.analyze('https://test-site.com')
      
      expect(blueprint.conversationFlow).toBeDefined()
      expect(blueprint.conversationFlow.urgencyTriggers).toHaveLength(3)
      expect(blueprint.conversationFlow.trustBuilders).toHaveLength(5)
      expect(blueprint.conversationFlow.objectionHandlers).toHaveLength(4)
      expect(blueprint.conversationFlow.closeRateOptimization).toBe(73)
    })

    it('should include pricing transparency for trust building', async () => {
      const analyzer = new PricingAnalyzer()
      const mockContent = `
        Service Call: $89
        Hourly Rate: $125-$175
        Emergency Rate: $200-$250
        Free Estimates Available
      `
      
      const pricing = await analyzer.analyze(mockContent)
      
      expect(pricing.serviceCall).toBe(89)
      expect(pricing.hourlyRate).toEqual({ min: 125, max: 175 })
      expect(pricing.emergencyRate).toEqual({ min: 200, max: 250 })
      expect(pricing.freeEstimates).toBe(true)
    })
  })

  describe('Performance Benchmarks', () => {
    it('should handle concurrent blueprint analyses', async () => {
      const urls = [
        'https://site1.com',
        'https://site2.com',
        'https://site3.com',
        'https://site4.com',
        'https://site5.com'
      ]
      
      const start = performance.now()
      const results = await Promise.all(
        urls.map(url => blueprintEngine.analyze(url))
      )
      const duration = performance.now() - start
      
      expect(results).toHaveLength(5)
      expect(duration).toBeLessThan(30000) // All 5 should complete within 30s
      results.forEach(result => {
        expect(result).toHaveProperty('services')
        expect(result).toHaveProperty('confidence')
      })
    })

    it('should cache and reuse analysis results', async () => {
      const url = 'https://cached-site.com'
      
      // First analysis
      const result1 = await measurePerformance(
        'Initial Analysis',
        async () => blueprintEngine.analyze(url),
        30000
      )
      
      // Second analysis (should be cached)
      const result2 = await measurePerformance(
        'Cached Analysis',
        async () => blueprintEngine.analyze(url),
        100 // Should be near-instant
      )
      
      expect(result1.passed).toBe(true)
      expect(result2.passed).toBe(true)
      expect(result2.duration).toBeLessThan(100)
      expect(result1.result).toEqual(result2.result)
    })
  })
})