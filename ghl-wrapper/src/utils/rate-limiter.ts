/**
 * Rate limiting implementation for GHL API v2
 * Limits: 100 requests per 10 seconds, 200k requests per day
 */

import Bottleneck from 'bottleneck';
import { EventEmitter } from 'events';

export interface RateLimiterConfig {
  maxBurst?: number;      // Max requests per 10 seconds (default: 100)
  maxDaily?: number;      // Max requests per day (default: 200000)
  reservoirRefreshInterval?: number;  // Daily reset interval (default: 24 hours)
  highWater?: number;     // Start slowing down when this many jobs queued
  strategy?: Bottleneck.Strategy;
}

export interface RateLimitStats {
  running: number;
  queued: number;
  dailyUsed: number;
  dailyRemaining: number;
  burstUsed: number;
  burstRemaining: number;
}

export class RateLimiter extends EventEmitter {
  private limiter: Bottleneck;
  private dailyCounter: number = 0;
  private dailyLimit: number;
  private lastResetTime: number = Date.now();
  private resetInterval: NodeJS.Timeout;

  constructor(locationId: string, config: RateLimiterConfig = {}) {
    super();
    
    this.dailyLimit = config.maxDaily || 200000;
    
    // Configure Bottleneck for burst limiting (100 requests per 10 seconds)
    this.limiter = new Bottleneck({
      id: `ghl-limiter-${locationId}`,
      
      // Burst limits: 100 requests per 10 seconds
      reservoir: config.maxBurst || 100,
      reservoirRefreshAmount: config.maxBurst || 100,
      reservoirRefreshInterval: 10 * 1000, // 10 seconds
      
      // Queue configuration
      maxConcurrent: 10,
      minTime: 100, // Minimum 100ms between requests
      highWater: config.highWater || 1000,
      strategy: config.strategy || Bottleneck.strategy.LEAK,
      
      // Penalties for rate limit errors
      rejectOnDrop: true
    });

    // Set up event listeners
    this.setupEventListeners();
    
    // Set up daily reset
    this.setupDailyReset();
  }

  /**
   * Schedule a request with rate limiting
   */
  async schedule<T>(fn: () => Promise<T>, priority?: number): Promise<T> {
    // Check daily limit
    if (this.dailyCounter >= this.dailyLimit) {
      const resetIn = this.getTimeUntilReset();
      this.emit('daily:limit:exceeded', { resetIn });
      throw new Error(`Daily rate limit exceeded. Resets in ${Math.ceil(resetIn / 1000 / 60)} minutes`);
    }

    try {
      const result = await this.limiter.schedule({ priority }, async () => {
        this.dailyCounter++;
        this.emit('request:scheduled', this.getStats());
        return await fn();
      });
      
      return result;
    } catch (error) {
      if (error instanceof Bottleneck.BottleneckError) {
        this.emit('rate:limit:error', error);
        throw new Error(`Rate limit error: ${error.message}`);
      }
      throw error;
    }
  }

  /**
   * Schedule multiple requests with rate limiting
   */
  async scheduleBatch<T>(
    fns: Array<() => Promise<T>>,
    options?: { priority?: number; stopOnError?: boolean }
  ): Promise<Array<{ success: boolean; result?: T; error?: Error }>> {
    const results: Array<{ success: boolean; result?: T; error?: Error }> = [];
    
    for (const fn of fns) {
      try {
        const result = await this.schedule(fn, options?.priority);
        results.push({ success: true, result });
      } catch (error) {
        results.push({ success: false, error: error as Error });
        
        if (options?.stopOnError) {
          break;
        }
      }
    }
    
    return results;
  }

  /**
   * Get current rate limit statistics
   */
  getStats(): RateLimitStats {
    const counts = this.limiter.counts();
    const reservoir = this.limiter.reservoir ?? 0;
    
    return {
      running: counts.RUNNING,
      queued: counts.QUEUED,
      dailyUsed: this.dailyCounter,
      dailyRemaining: Math.max(0, this.dailyLimit - this.dailyCounter),
      burstUsed: 100 - reservoir,
      burstRemaining: Math.max(0, reservoir)
    };
  }

  /**
   * Check if rate limited
   */
  isRateLimited(): boolean {
    return this.dailyCounter >= this.dailyLimit || (this.limiter.reservoir ?? 0) <= 0;
  }

  /**
   * Get time until daily reset
   */
  getTimeUntilReset(): number {
    const now = Date.now();
    const timeSinceReset = now - this.lastResetTime;
    const resetInterval = 24 * 60 * 60 * 1000; // 24 hours
    return Math.max(0, resetInterval - timeSinceReset);
  }

  /**
   * Update rate limits dynamically
   */
  updateLimits(config: Partial<RateLimiterConfig>): void {
    if (config.maxBurst) {
      this.limiter.updateSettings({
        reservoir: config.maxBurst,
        reservoirRefreshAmount: config.maxBurst
      });
    }
    
    if (config.maxDaily) {
      this.dailyLimit = config.maxDaily;
    }
    
    this.emit('limits:updated', config);
  }

  /**
   * Pause processing
   */
  async pause(): Promise<void> {
    await this.limiter.stop();
    this.emit('limiter:paused');
  }

  /**
   * Resume processing
   */
  resume(): void {
    this.limiter.stop({ dropWaitingJobs: false });
    this.emit('limiter:resumed');
  }

  /**
   * Get queue information
   */
  getQueueInfo(): {
    size: number;
    running: number;
    queued: number;
    done: number;
  } {
    const counts = this.limiter.counts();
    return {
      size: counts.QUEUED + counts.RUNNING,
      running: counts.RUNNING,
      queued: counts.QUEUED,
      done: counts.DONE
    };
  }

  /**
   * Clear the queue
   */
  async clearQueue(): Promise<void> {
    await this.limiter.stop({ dropWaitingJobs: true });
    this.emit('queue:cleared');
  }

  /**
   * Set up event listeners
   */
  private setupEventListeners(): void {
    // Bottleneck events
    this.limiter.on('error', (error) => {
      this.emit('error', error);
    });

    this.limiter.on('failed', (error, jobInfo) => {
      this.emit('job:failed', { error, jobInfo });
    });

    this.limiter.on('retry', (message, jobInfo) => {
      this.emit('job:retry', { message, jobInfo });
    });

    this.limiter.on('dropped', (dropped) => {
      this.emit('jobs:dropped', { count: dropped.length });
    });

    this.limiter.on('depleted', () => {
      this.emit('burst:depleted', this.getStats());
    });

    this.limiter.on('debug', (message) => {
      this.emit('debug', message);
    });

    // Check thresholds
    this.limiter.on('queued', () => {
      const stats = this.getStats();
      
      // Warn when approaching daily limit
      if (stats.dailyRemaining < 1000) {
        this.emit('daily:limit:warning', stats);
      }
      
      // Warn when queue is getting large
      if (stats.queued > 100) {
        this.emit('queue:warning', stats);
      }
    });
  }

  /**
   * Set up daily counter reset
   */
  private setupDailyReset(): void {
    // Reset immediately if needed
    const timeSinceLastReset = Date.now() - this.lastResetTime;
    if (timeSinceLastReset >= 24 * 60 * 60 * 1000) {
      this.resetDailyCounter();
    }

    // Set up interval for future resets
    this.resetInterval = setInterval(() => {
      this.resetDailyCounter();
    }, 24 * 60 * 60 * 1000); // Every 24 hours
  }

  /**
   * Reset daily counter
   */
  private resetDailyCounter(): void {
    const previousCount = this.dailyCounter;
    this.dailyCounter = 0;
    this.lastResetTime = Date.now();
    
    this.emit('daily:reset', {
      previousCount,
      resetTime: this.lastResetTime
    });
  }

  /**
   * Clean up resources
   */
  async destroy(): Promise<void> {
    clearInterval(this.resetInterval);
    await this.limiter.disconnect();
    this.removeAllListeners();
  }
}

/**
 * Rate limiter factory for managing multiple location rate limiters
 */
export class RateLimiterFactory {
  private static limiters: Map<string, RateLimiter> = new Map();

  /**
   * Get or create a rate limiter for a location
   */
  static getLimiter(locationId: string, config?: RateLimiterConfig): RateLimiter {
    let limiter = this.limiters.get(locationId);
    
    if (!limiter) {
      limiter = new RateLimiter(locationId, config);
      this.limiters.set(locationId, limiter);
    }
    
    return limiter;
  }

  /**
   * Remove a rate limiter
   */
  static async removeLimiter(locationId: string): Promise<void> {
    const limiter = this.limiters.get(locationId);
    if (limiter) {
      await limiter.destroy();
      this.limiters.delete(locationId);
    }
  }

  /**
   * Get all active limiters
   */
  static getActiveLimiters(): Map<string, RateLimiter> {
    return new Map(this.limiters);
  }

  /**
   * Clean up all limiters
   */
  static async destroyAll(): Promise<void> {
    const destroyPromises = Array.from(this.limiters.values()).map(limiter => limiter.destroy());
    await Promise.all(destroyPromises);
    this.limiters.clear();
  }
}