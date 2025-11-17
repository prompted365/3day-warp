/**
 * A/B Test Engine
 * INDIA TEAM - Campaign optimization through testing
 */

import { ABTestConfig, ABTestVariant, VariantMetrics } from '../core/types';

interface TestResult {
  winner: string;
  confidence: number;
  improvement: number;
  significance: number;
  recommendation: string;
}

interface StatisticalTest {
  pValue: number;
  zScore: number;
  confidence: number;
  sampleSize: number;
  effect: number;
}

export class ABTestEngine {
  private tests: Map<string, ABTestConfig>;
  private variantData: Map<string, VariantMetrics>;

  constructor() {
    this.tests = new Map();
    this.variantData = new Map();
  }

  /**
   * Create a new A/B test
   */
  createTest(test: ABTestConfig): ABTestConfig {
    // Validate test configuration
    this.validateTestConfig(test);

    // Initialize variant metrics
    for (const variant of test.variants) {
      this.variantData.set(variant.id, {
        impressions: 0,
        clicks: 0,
        conversions: 0,
        revenue: 0,
        confidence: 0
      });
    }

    test.status = 'draft';
    this.tests.set(test.id, test);

    return test;
  }

  /**
   * Start an A/B test
   */
  startTest(testId: string): void {
    const test = this.tests.get(testId);
    if (!test) {
      throw new Error(`Test ${testId} not found`);
    }

    if (test.status !== 'draft') {
      throw new Error(`Test ${testId} is not in draft status`);
    }

    test.status = 'running';
    this.tests.set(testId, test);
  }

  /**
   * Stop an A/B test
   */
  stopTest(testId: string): void {
    const test = this.tests.get(testId);
    if (!test) {
      throw new Error(`Test ${testId} not found`);
    }

    test.status = 'completed';
    this.tests.set(testId, test);
  }

  /**
   * Select variant for user based on test configuration
   */
  selectVariant(test: ABTestConfig, userId?: string): ABTestVariant {
    if (test.status !== 'running') {
      throw new Error(`Test ${test.id} is not running`);
    }

    // Use user ID for consistent variant assignment
    const hash = userId ? this.hashString(userId) : Math.random();
    const ratio = hash % 1;

    let cumulativeRatio = 0;
    for (let i = 0; i < test.variants.length; i++) {
      cumulativeRatio += test.splitRatio[i] / 100;
      if (ratio <= cumulativeRatio) {
        return test.variants[i];
      }
    }

    // Fallback to first variant
    return test.variants[0];
  }

  /**
   * Record test event
   */
  recordEvent(
    testId: string,
    variantId: string,
    eventType: 'impression' | 'click' | 'conversion',
    value?: number
  ): void {
    const test = this.tests.get(testId);
    if (!test || test.status !== 'running') {
      return;
    }

    const variant = test.variants.find(v => v.id === variantId);
    if (!variant) {
      return;
    }

    const metrics = this.variantData.get(variantId);
    if (!metrics) {
      return;
    }

    // Update metrics
    switch (eventType) {
      case 'impression':
        metrics.impressions++;
        break;
      case 'click':
        metrics.clicks++;
        break;
      case 'conversion':
        metrics.conversions++;
        if (value) {
          metrics.revenue += value;
        }
        break;
    }

    // Update variant performance
    variant.performance = metrics;
    this.variantData.set(variantId, metrics);

    // Check if test should be stopped
    this.checkTestCompletion(testId);
  }

  /**
   * Analyze test results
   */
  analyzeTest(testId: string): TestResult {
    const test = this.tests.get(testId);
    if (!test) {
      throw new Error(`Test ${testId} not found`);
    }

    const variants = test.variants;
    if (variants.length < 2) {
      throw new Error('Test must have at least 2 variants');
    }

    // Calculate conversion rates
    const conversionRates = variants.map(variant => {
      const metrics = variant.performance;
      return {
        variantId: variant.id,
        name: variant.name,
        conversionRate: metrics.impressions > 0 ? metrics.conversions / metrics.impressions : 0,
        impressions: metrics.impressions,
        conversions: metrics.conversions,
        revenue: metrics.revenue
      };
    });

    // Find best performing variant
    const bestVariant = conversionRates.reduce((best, current) => 
      current.conversionRate > best.conversionRate ? current : best
    );

    // Calculate statistical significance
    const controlVariant = conversionRates[0];
    const testVariant = bestVariant.variantId !== controlVariant.variantId ? 
      bestVariant : conversionRates[1];

    const statTest = this.performStatisticalTest(
      controlVariant.conversions,
      controlVariant.impressions,
      testVariant.conversions,
      testVariant.impressions
    );

    const improvement = ((testVariant.conversionRate - controlVariant.conversionRate) / 
      controlVariant.conversionRate) * 100;

    // Generate recommendation
    const recommendation = this.generateRecommendation(
      statTest,
      improvement,
      bestVariant.name,
      conversionRates
    );

    return {
      winner: bestVariant.variantId,
      confidence: statTest.confidence,
      improvement,
      significance: statTest.pValue,
      recommendation
    };
  }

  /**
   * Get test performance data
   */
  getTestPerformance(testId: string): {
    test: ABTestConfig;
    variants: Array<{
      id: string;
      name: string;
      metrics: VariantMetrics;
      conversionRate: number;
      clickRate: number;
      revenuePerUser: number;
    }>;
  } {
    const test = this.tests.get(testId);
    if (!test) {
      throw new Error(`Test ${testId} not found`);
    }

    const variants = test.variants.map(variant => {
      const metrics = variant.performance;
      return {
        id: variant.id,
        name: variant.name,
        metrics,
        conversionRate: metrics.impressions > 0 ? metrics.conversions / metrics.impressions : 0,
        clickRate: metrics.impressions > 0 ? metrics.clicks / metrics.impressions : 0,
        revenuePerUser: metrics.impressions > 0 ? metrics.revenue / metrics.impressions : 0
      };
    });

    return { test, variants };
  }

  /**
   * Get all tests
   */
  getAllTests(): ABTestConfig[] {
    return Array.from(this.tests.values());
  }

  /**
   * Get tests by status
   */
  getTestsByStatus(status: 'draft' | 'running' | 'completed'): ABTestConfig[] {
    return Array.from(this.tests.values()).filter(test => test.status === status);
  }

  /**
   * Calculate minimum sample size for test
   */
  calculateSampleSize(
    baselineConversion: number,
    minimumDetectableEffect: number,
    power: number = 0.8,
    significance: number = 0.05
  ): number {
    // Using normal approximation for binomial proportions
    const zAlpha = this.getZScore(1 - significance / 2);
    const zBeta = this.getZScore(power);
    
    const p1 = baselineConversion;
    const p2 = baselineConversion * (1 + minimumDetectableEffect);
    const pPooled = (p1 + p2) / 2;
    
    const numerator = Math.pow(zAlpha * Math.sqrt(2 * pPooled * (1 - pPooled)) + 
                               zBeta * Math.sqrt(p1 * (1 - p1) + p2 * (1 - p2)), 2);
    const denominator = Math.pow(p2 - p1, 2);
    
    return Math.ceil(numerator / denominator);
  }

  /**
   * Validate test configuration
   */
  private validateTestConfig(test: ABTestConfig): void {
    if (!test.id || !test.name) {
      throw new Error('Test ID and name are required');
    }

    if (!test.variants || test.variants.length < 2) {
      throw new Error('Test must have at least 2 variants');
    }

    if (!test.splitRatio || test.splitRatio.length !== test.variants.length) {
      throw new Error('Split ratio must match number of variants');
    }

    const totalRatio = test.splitRatio.reduce((sum, ratio) => sum + ratio, 0);
    if (Math.abs(totalRatio - 100) > 0.1) {
      throw new Error('Split ratios must sum to 100%');
    }

    if (!test.metrics || test.metrics.length === 0) {
      throw new Error('Test must have at least one metric to track');
    }
  }

  /**
   * Check if test should be completed
   */
  private checkTestCompletion(testId: string): void {
    const test = this.tests.get(testId);
    if (!test || test.status !== 'running') {
      return;
    }

    // Check if we have enough data for statistical significance
    const totalImpressions = test.variants.reduce((sum, variant) => 
      sum + variant.performance.impressions, 0
    );

    // Minimum sample size threshold
    const minSampleSize = 1000;
    if (totalImpressions < minSampleSize) {
      return;
    }

    // Check statistical significance
    const analysis = this.analyzeTest(testId);
    if (analysis.confidence > 95) {
      test.winner = analysis.winner;
      test.confidence = analysis.confidence;
      this.stopTest(testId);
    }
  }

  /**
   * Perform statistical test (Z-test for proportions)
   */
  private performStatisticalTest(
    conversions1: number,
    impressions1: number,
    conversions2: number,
    impressions2: number
  ): StatisticalTest {
    if (impressions1 === 0 || impressions2 === 0) {
      return {
        pValue: 1,
        zScore: 0,
        confidence: 0,
        sampleSize: impressions1 + impressions2,
        effect: 0
      };
    }

    const p1 = conversions1 / impressions1;
    const p2 = conversions2 / impressions2;
    const pPooled = (conversions1 + conversions2) / (impressions1 + impressions2);
    
    const standardError = Math.sqrt(
      pPooled * (1 - pPooled) * (1 / impressions1 + 1 / impressions2)
    );

    const zScore = (p2 - p1) / standardError;
    const pValue = 2 * (1 - this.normalCDF(Math.abs(zScore)));
    const confidence = (1 - pValue) * 100;

    return {
      pValue,
      zScore,
      confidence,
      sampleSize: impressions1 + impressions2,
      effect: p2 - p1
    };
  }

  /**
   * Generate recommendation based on test results
   */
  private generateRecommendation(
    statTest: StatisticalTest,
    improvement: number,
    winnerName: string,
    variants: any[]
  ): string {
    if (statTest.confidence < 95) {
      return 'Test is not statistically significant. Continue running or increase sample size.';
    }

    if (improvement < 5) {
      return `Winner is ${winnerName}, but improvement is small (${improvement.toFixed(2)}%). Consider practical significance.`;
    }

    if (improvement > 20) {
      return `Strong winner: ${winnerName} with ${improvement.toFixed(2)}% improvement. Implement immediately.`;
    }

    return `Winner: ${winnerName} with ${improvement.toFixed(2)}% improvement. Consider implementing.`;
  }

  /**
   * Hash string for consistent variant assignment
   */
  private hashString(str: string): number {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // Convert to 32-bit integer
    }
    return Math.abs(hash) / 2147483647; // Normalize to 0-1
  }

  /**
   * Get Z-score for given probability
   */
  private getZScore(probability: number): number {
    // Approximation of inverse normal CDF
    if (probability === 0.5) return 0;
    if (probability === 0.95) return 1.645;
    if (probability === 0.975) return 1.96;
    if (probability === 0.99) return 2.326;
    if (probability === 0.995) return 2.576;
    
    // Simple approximation for other values
    return Math.sqrt(2) * this.inverseErrorFunction(2 * probability - 1);
  }

  /**
   * Approximation of inverse error function
   */
  private inverseErrorFunction(x: number): number {
    const a = 0.147;
    const sign = x < 0 ? -1 : 1;
    x = Math.abs(x);
    
    const ln1MinusX2 = Math.log(1 - x * x);
    const term1 = 2 / (Math.PI * a) + ln1MinusX2 / 2;
    const term2 = ln1MinusX2 / a;
    
    return sign * Math.sqrt(Math.sqrt(term1 * term1 - term2) - term1);
  }

  /**
   * Normal cumulative distribution function
   */
  private normalCDF(x: number): number {
    return 0.5 * (1 + this.errorFunction(x / Math.sqrt(2)));
  }

  /**
   * Error function approximation
   */
  private errorFunction(x: number): number {
    const a1 = 0.254829592;
    const a2 = -0.284496736;
    const a3 = 1.421413741;
    const a4 = -1.453152027;
    const a5 = 1.061405429;
    const p = 0.3275911;

    const sign = x < 0 ? -1 : 1;
    x = Math.abs(x);

    const t = 1 / (1 + p * x);
    const y = 1 - (((((a5 * t + a4) * t) + a3) * t + a2) * t + a1) * t * Math.exp(-x * x);

    return sign * y;
  }
}