/**
 * Campaign Queue Manager
 * INDIA TEAM - Scheduled and triggered campaign execution
 */

import EventEmitter from 'events';
import { CampaignQueue } from '../core/types';

interface QueueStats {
  pending: number;
  processing: number;
  completed: number;
  failed: number;
  totalProcessed: number;
  averageProcessingTime: number;
}

interface QueueConfig {
  maxConcurrency: number;
  retryAttempts: number;
  retryDelay: number;
  processingTimeout: number;
  priorityWeights: Record<number, number>;
}

export class QueueManager extends EventEmitter {
  private queue: CampaignQueue[];
  private processing: Map<string, CampaignQueue>;
  private completed: Map<string, CampaignQueue>;
  private failed: Map<string, CampaignQueue>;
  private config: QueueConfig;
  private isRunning: boolean = false;
  private processInterval: NodeJS.Timeout | null = null;
  private stats: QueueStats;

  constructor(config?: Partial<QueueConfig>) {
    super();
    this.queue = [];
    this.processing = new Map();
    this.completed = new Map();
    this.failed = new Map();
    
    this.config = {
      maxConcurrency: 5,
      retryAttempts: 3,
      retryDelay: 60000, // 1 minute
      processingTimeout: 300000, // 5 minutes
      priorityWeights: {
        1: 0.1,
        2: 0.2,
        3: 0.3,
        4: 0.4,
        5: 0.5,
        6: 0.6,
        7: 0.7,
        8: 0.8,
        9: 0.9,
        10: 1.0
      },
      ...config
    };

    this.stats = {
      pending: 0,
      processing: 0,
      completed: 0,
      failed: 0,
      totalProcessed: 0,
      averageProcessingTime: 0
    };
  }

  /**
   * Start the queue manager
   */
  async start(): Promise<void> {
    if (this.isRunning) {
      return;
    }

    this.isRunning = true;
    this.emit('queue:started');

    // Start processing loop
    this.processInterval = setInterval(() => {
      this.processQueue();
    }, 1000);

    // Load any persisted jobs
    await this.loadPersistedJobs();
  }

  /**
   * Stop the queue manager
   */
  async stop(): Promise<void> {
    this.isRunning = false;

    if (this.processInterval) {
      clearInterval(this.processInterval);
      this.processInterval = null;
    }

    // Wait for current jobs to complete
    await this.waitForProcessingToComplete();

    // Persist pending jobs
    await this.persistPendingJobs();

    this.emit('queue:stopped');
  }

  /**
   * Add a job to the queue
   */
  async enqueue(job: CampaignQueue): Promise<void> {
    // Validate job
    this.validateJob(job);

    // Set initial status
    job.status = 'pending';
    job.attempts = 0;

    // Add to queue
    this.queue.push(job);

    // Sort by priority and schedule time
    this.sortQueue();

    // Update stats
    this.updateStats();

    this.emit('job:enqueued', job);

    // Try to process immediately if we have capacity
    if (this.processing.size < this.config.maxConcurrency) {
      this.processQueue();
    }
  }

  /**
   * Process next job in queue
   */
  async processNext(): Promise<void> {
    if (!this.isRunning || this.processing.size >= this.config.maxConcurrency) {
      return;
    }

    const job = this.getNextJob();
    if (!job) {
      return;
    }

    await this.processJob(job);
  }

  /**
   * Mark job as complete
   */
  async markComplete(jobId: string): Promise<void> {
    const job = this.processing.get(jobId);
    if (!job) {
      throw new Error(`Job ${jobId} not found in processing queue`);
    }

    // Update job status
    job.status = 'completed';
    
    // Move to completed
    this.processing.delete(jobId);
    this.completed.set(jobId, job);

    // Update stats
    this.updateStats();

    this.emit('job:completed', job);
  }

  /**
   * Mark job as failed
   */
  async markFailed(jobId: string, error: string): Promise<void> {
    const job = this.processing.get(jobId);
    if (!job) {
      throw new Error(`Job ${jobId} not found in processing queue`);
    }

    // Update job
    job.status = 'failed';
    job.lastError = error;
    job.attempts++;

    // Remove from processing
    this.processing.delete(jobId);

    // Check if we should retry
    if (job.attempts < this.config.retryAttempts) {
      // Reschedule with delay
      job.scheduledAt = new Date(Date.now() + this.config.retryDelay);
      job.status = 'pending';
      
      this.queue.push(job);
      this.sortQueue();
      
      this.emit('job:retrying', job);
    } else {
      // Move to failed
      this.failed.set(jobId, job);
      this.emit('job:failed', job);
    }

    // Update stats
    this.updateStats();
  }

  /**
   * Get queue statistics
   */
  getStats(): QueueStats {
    this.updateStats();
    return { ...this.stats };
  }

  /**
   * Get all jobs by status
   */
  getJobsByStatus(status: 'pending' | 'processing' | 'completed' | 'failed'): CampaignQueue[] {
    switch (status) {
      case 'pending':
        return [...this.queue];
      case 'processing':
        return Array.from(this.processing.values());
      case 'completed':
        return Array.from(this.completed.values());
      case 'failed':
        return Array.from(this.failed.values());
      default:
        return [];
    }
  }

  /**
   * Get job by ID
   */
  getJob(jobId: string): CampaignQueue | undefined {
    // Check all queues
    const pending = this.queue.find(j => j.id === jobId);
    if (pending) return pending;

    const processing = this.processing.get(jobId);
    if (processing) return processing;

    const completed = this.completed.get(jobId);
    if (completed) return completed;

    const failed = this.failed.get(jobId);
    if (failed) return failed;

    return undefined;
  }

  /**
   * Cancel a job
   */
  async cancelJob(jobId: string): Promise<void> {
    // Check if it's in pending queue
    const pendingIndex = this.queue.findIndex(j => j.id === jobId);
    if (pendingIndex >= 0) {
      const job = this.queue[pendingIndex];
      this.queue.splice(pendingIndex, 1);
      this.emit('job:cancelled', job);
      return;
    }

    // Check if it's processing
    const processingJob = this.processing.get(jobId);
    if (processingJob) {
      // Move to failed with cancellation error
      await this.markFailed(jobId, 'Job cancelled');
      return;
    }

    throw new Error(`Job ${jobId} not found or cannot be cancelled`);
  }

  /**
   * Clear completed jobs
   */
  clearCompleted(): void {
    const count = this.completed.size;
    this.completed.clear();
    this.updateStats();
    this.emit('queue:cleared', { type: 'completed', count });
  }

  /**
   * Clear failed jobs
   */
  clearFailed(): void {
    const count = this.failed.size;
    this.failed.clear();
    this.updateStats();
    this.emit('queue:cleared', { type: 'failed', count });
  }

  /**
   * Process the queue
   */
  private async processQueue(): Promise<void> {
    while (this.isRunning && 
           this.processing.size < this.config.maxConcurrency &&
           this.queue.length > 0) {
      
      const job = this.getNextJob();
      if (!job) {
        break;
      }

      await this.processJob(job);
    }
  }

  /**
   * Get next job to process
   */
  private getNextJob(): CampaignQueue | null {
    if (this.queue.length === 0) {
      return null;
    }

    const now = new Date();
    
    // Find first job that is ready to run
    for (let i = 0; i < this.queue.length; i++) {
      const job = this.queue[i];
      if (job.scheduledAt <= now) {
        // Remove from queue
        this.queue.splice(i, 1);
        return job;
      }
    }

    return null;
  }

  /**
   * Process a single job
   */
  private async processJob(job: CampaignQueue): Promise<void> {
    // Move to processing
    job.status = 'processing';
    this.processing.set(job.id, job);

    // Update stats
    this.updateStats();

    // Set timeout
    const timeout = setTimeout(() => {
      this.markFailed(job.id, 'Processing timeout');
    }, this.config.processingTimeout);

    try {
      // Emit job ready event
      this.emit('job:ready', job);

      // The actual processing is handled by the campaign engine
      // This just manages the queue state

    } catch (error) {
      clearTimeout(timeout);
      await this.markFailed(job.id, error.message);
    }
  }

  /**
   * Sort queue by priority and schedule time
   */
  private sortQueue(): void {
    this.queue.sort((a, b) => {
      // First sort by priority (higher priority first)
      const priorityDiff = b.priority - a.priority;
      if (priorityDiff !== 0) {
        return priorityDiff;
      }

      // Then by scheduled time (earlier first)
      return a.scheduledAt.getTime() - b.scheduledAt.getTime();
    });
  }

  /**
   * Update queue statistics
   */
  private updateStats(): void {
    this.stats.pending = this.queue.length;
    this.stats.processing = this.processing.size;
    this.stats.completed = this.completed.size;
    this.stats.failed = this.failed.size;
    this.stats.totalProcessed = this.completed.size + this.failed.size;

    // Calculate average processing time
    if (this.completed.size > 0) {
      let totalTime = 0;
      let count = 0;

      for (const job of this.completed.values()) {
        if (job.metadata?.processingTime) {
          totalTime += job.metadata.processingTime;
          count++;
        }
      }

      if (count > 0) {
        this.stats.averageProcessingTime = totalTime / count;
      }
    }
  }

  /**
   * Validate job before adding to queue
   */
  private validateJob(job: CampaignQueue): void {
    if (!job.id) {
      throw new Error('Job ID is required');
    }

    if (!job.campaignId) {
      throw new Error('Campaign ID is required');
    }

    if (!job.scheduledAt) {
      throw new Error('Scheduled time is required');
    }

    if (job.priority < 1 || job.priority > 10) {
      throw new Error('Priority must be between 1 and 10');
    }

    // Check for duplicate job IDs
    if (this.getJob(job.id)) {
      throw new Error(`Job ${job.id} already exists`);
    }
  }

  /**
   * Wait for all processing jobs to complete
   */
  private async waitForProcessingToComplete(): Promise<void> {
    while (this.processing.size > 0) {
      await new Promise(resolve => setTimeout(resolve, 100));
    }
  }

  /**
   * Load persisted jobs from storage
   */
  private async loadPersistedJobs(): Promise<void> {
    // In production, this would load from database
    // For now, we'll just emit an event
    this.emit('queue:loading');
  }

  /**
   * Persist pending jobs to storage
   */
  private async persistPendingJobs(): Promise<void> {
    // In production, this would save to database
    // For now, we'll just emit an event
    this.emit('queue:persisting', {
      pending: this.queue.length,
      processing: this.processing.size
    });
  }
}