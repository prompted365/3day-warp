/**
 * Channel Orchestrator
 * INDIA TEAM - Multi-channel message delivery coordination
 */

import EventEmitter from 'events';
import { ChannelType, MessageTemplate } from './types';

interface ChannelResult {
  success: boolean;
  messageId?: string;
  error?: string;
  deliveryStatus?: 'sent' | 'delivered' | 'failed';
  metadata?: Record<string, any>;
}

interface ChannelProvider {
  type: ChannelType;
  send(recipient: any, message: any, options?: any): Promise<ChannelResult>;
  getStatus(messageId: string): Promise<string>;
  isAvailable(): Promise<boolean>;
}

interface DeliveryOptions {
  campaignId?: string;
  executionId?: string;
  isFallback?: boolean;
  priority?: number;
  retryCount?: number;
}

interface ChannelConfig {
  type: ChannelType;
  provider: ChannelProvider;
  enabled: boolean;
  rateLimit: number;
  retryAttempts: number;
  timeout: number;
}

export class ChannelOrchestrator extends EventEmitter {
  private channels: Map<ChannelType, ChannelConfig>;
  private rateLimits: Map<ChannelType, number[]>;
  private isRunning: boolean = false;

  constructor() {
    super();
    this.channels = new Map();
    this.rateLimits = new Map();
    this.initializeChannels();
  }

  /**
   * Start the channel orchestrator
   */
  async start(): Promise<void> {
    if (this.isRunning) {
      return;
    }

    this.isRunning = true;
    
    // Initialize all channels
    for (const [type, config] of this.channels) {
      try {
        const isAvailable = await config.provider.isAvailable();
        if (!isAvailable) {
          this.emit('channel:unavailable', { type });
        }
      } catch (error) {
        this.emit('channel:error', { type, error });
      }
    }

    this.emit('orchestrator:started');
  }

  /**
   * Stop the channel orchestrator
   */
  async stop(): Promise<void> {
    this.isRunning = false;
    this.emit('orchestrator:stopped');
  }

  /**
   * Send message through specified channel
   */
  async send(
    channelType: ChannelType,
    recipient: any,
    message: any,
    options: DeliveryOptions = {}
  ): Promise<ChannelResult> {
    if (!this.isRunning) {
      throw new Error('Channel orchestrator is not running');
    }

    const channel = this.channels.get(channelType);
    if (!channel) {
      throw new Error(`Channel ${channelType} not configured`);
    }

    if (!channel.enabled) {
      throw new Error(`Channel ${channelType} is disabled`);
    }

    // Check rate limits
    if (!this.checkRateLimit(channelType)) {
      throw new Error(`Rate limit exceeded for channel ${channelType}`);
    }

    try {
      // Update rate limit
      this.updateRateLimit(channelType);

      // Send message
      const result = await channel.provider.send(recipient, message, options);

      // Emit events based on result
      if (result.success) {
        this.emit('message:sent', {
          channelType,
          recipient,
          messageId: result.messageId,
          campaignId: options.campaignId,
          executionId: options.executionId,
          isFallback: options.isFallback || false
        });

        // Check delivery status if messageId provided
        if (result.messageId) {
          this.trackDeliveryStatus(channelType, result.messageId, options);
        }
      } else {
        this.emit('message:failed', {
          channelType,
          recipient,
          error: result.error,
          campaignId: options.campaignId,
          executionId: options.executionId
        });
      }

      return result;

    } catch (error) {
      this.emit('message:error', {
        channelType,
        recipient,
        error: error.message,
        campaignId: options.campaignId,
        executionId: options.executionId
      });

      throw error;
    }
  }

  /**
   * Send message with fallback channels
   */
  async sendWithFallback(
    primaryChannel: ChannelType,
    fallbackChannels: ChannelType[],
    recipient: any,
    message: any,
    options: DeliveryOptions = {}
  ): Promise<ChannelResult> {
    // Try primary channel first
    try {
      const result = await this.send(primaryChannel, recipient, message, options);
      if (result.success) {
        return result;
      }
    } catch (error) {
      this.emit('channel:fallback_triggered', {
        primaryChannel,
        error: error.message,
        campaignId: options.campaignId
      });
    }

    // Try fallback channels
    for (const channelType of fallbackChannels) {
      try {
        const result = await this.send(channelType, recipient, message, {
          ...options,
          isFallback: true
        });
        
        if (result.success) {
          return result;
        }
      } catch (error) {
        this.emit('channel:fallback_failed', {
          channelType,
          error: error.message,
          campaignId: options.campaignId
        });
      }
    }

    throw new Error('All channels failed');
  }

  /**
   * Get channel status
   */
  async getChannelStatus(channelType: ChannelType): Promise<{
    available: boolean;
    enabled: boolean;
    rateLimit: number;
    currentUsage: number;
  }> {
    const channel = this.channels.get(channelType);
    if (!channel) {
      throw new Error(`Channel ${channelType} not found`);
    }

    const available = await channel.provider.isAvailable();
    const usage = this.getCurrentUsage(channelType);

    return {
      available,
      enabled: channel.enabled,
      rateLimit: channel.rateLimit,
      currentUsage: usage
    };
  }

  /**
   * Get all channel statuses
   */
  async getAllChannelStatuses(): Promise<Record<string, any>> {
    const statuses: Record<string, any> = {};

    for (const channelType of this.channels.keys()) {
      try {
        statuses[channelType] = await this.getChannelStatus(channelType);
      } catch (error) {
        statuses[channelType] = { error: error.message };
      }
    }

    return statuses;
  }

  /**
   * Enable/disable channel
   */
  setChannelEnabled(channelType: ChannelType, enabled: boolean): void {
    const channel = this.channels.get(channelType);
    if (!channel) {
      throw new Error(`Channel ${channelType} not found`);
    }

    channel.enabled = enabled;
    this.emit('channel:status_changed', { channelType, enabled });
  }

  /**
   * Update channel rate limit
   */
  setChannelRateLimit(channelType: ChannelType, rateLimit: number): void {
    const channel = this.channels.get(channelType);
    if (!channel) {
      throw new Error(`Channel ${channelType} not found`);
    }

    channel.rateLimit = rateLimit;
    this.emit('channel:rate_limit_updated', { channelType, rateLimit });
  }

  /**
   * Initialize default channels
   */
  private initializeChannels(): void {
    // SMS Channel
    this.channels.set(ChannelType.SMS, {
      type: ChannelType.SMS,
      provider: new SMSProvider(),
      enabled: true,
      rateLimit: 100, // per minute
      retryAttempts: 3,
      timeout: 30000
    });

    // Email Channel
    this.channels.set(ChannelType.EMAIL, {
      type: ChannelType.EMAIL,
      provider: new EmailProvider(),
      enabled: true,
      rateLimit: 200, // per minute
      retryAttempts: 3,
      timeout: 30000
    });

    // Phone Channel
    this.channels.set(ChannelType.PHONE, {
      type: ChannelType.PHONE,
      provider: new PhoneProvider(),
      enabled: true,
      rateLimit: 50, // per minute
      retryAttempts: 2,
      timeout: 60000
    });

    // Initialize rate limit tracking
    for (const channelType of this.channels.keys()) {
      this.rateLimits.set(channelType, []);
    }
  }

  /**
   * Check if channel is within rate limit
   */
  private checkRateLimit(channelType: ChannelType): boolean {
    const channel = this.channels.get(channelType);
    if (!channel) {
      return false;
    }

    const usage = this.getCurrentUsage(channelType);
    return usage < channel.rateLimit;
  }

  /**
   * Update rate limit tracking
   */
  private updateRateLimit(channelType: ChannelType): void {
    const timestamps = this.rateLimits.get(channelType) || [];
    const now = Date.now();
    
    // Add current timestamp
    timestamps.push(now);
    
    // Remove timestamps older than 1 minute
    const oneMinuteAgo = now - 60000;
    const filtered = timestamps.filter(ts => ts > oneMinuteAgo);
    
    this.rateLimits.set(channelType, filtered);
  }

  /**
   * Get current usage for channel
   */
  private getCurrentUsage(channelType: ChannelType): number {
    const timestamps = this.rateLimits.get(channelType) || [];
    const now = Date.now();
    const oneMinuteAgo = now - 60000;
    
    return timestamps.filter(ts => ts > oneMinuteAgo).length;
  }

  /**
   * Track delivery status
   */
  private async trackDeliveryStatus(
    channelType: ChannelType,
    messageId: string,
    options: DeliveryOptions
  ): Promise<void> {
    const channel = this.channels.get(channelType);
    if (!channel) {
      return;
    }

    // Poll for delivery status
    const pollInterval = 5000; // 5 seconds
    const maxPolls = 12; // 1 minute total
    let polls = 0;

    const pollStatus = async () => {
      try {
        const status = await channel.provider.getStatus(messageId);
        
        if (status === 'delivered') {
          this.emit('message:delivered', {
            channelType,
            messageId,
            campaignId: options.campaignId,
            executionId: options.executionId
          });
          return;
        }

        if (status === 'failed') {
          this.emit('message:delivery_failed', {
            channelType,
            messageId,
            campaignId: options.campaignId,
            executionId: options.executionId
          });
          return;
        }

        // Continue polling if still pending
        if (polls < maxPolls && status === 'pending') {
          polls++;
          setTimeout(pollStatus, pollInterval);
        }

      } catch (error) {
        this.emit('message:status_error', {
          channelType,
          messageId,
          error: error.message
        });
      }
    };

    // Start polling after initial delay
    setTimeout(pollStatus, pollInterval);
  }
}

/**
 * SMS Provider Implementation
 */
class SMSProvider implements ChannelProvider {
  type: ChannelType = ChannelType.SMS;

  async send(recipient: any, message: any, options?: any): Promise<ChannelResult> {
    try {
      // Validate recipient has phone number
      if (!recipient.phone) {
        throw new Error('Recipient phone number is required');
      }

      // Here you would integrate with SMS service (Twilio, etc.)
      // For now, we'll simulate the call
      const messageId = `sms_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

      // Simulate API call
      await this.simulateApiCall();

      return {
        success: true,
        messageId,
        deliveryStatus: 'sent',
        metadata: {
          provider: 'twilio',
          cost: 0.0075,
          segments: Math.ceil(message.body.length / 160)
        }
      };

    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }

  async getStatus(messageId: string): Promise<string> {
    // Simulate status check
    await this.simulateApiCall();
    return Math.random() > 0.1 ? 'delivered' : 'pending';
  }

  async isAvailable(): Promise<boolean> {
    // Check if SMS service is available
    return true;
  }

  private async simulateApiCall(): Promise<void> {
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 100 + Math.random() * 200));
  }
}

/**
 * Email Provider Implementation
 */
class EmailProvider implements ChannelProvider {
  type: ChannelType = ChannelType.EMAIL;

  async send(recipient: any, message: any, options?: any): Promise<ChannelResult> {
    try {
      // Validate recipient has email
      if (!recipient.email) {
        throw new Error('Recipient email is required');
      }

      // Here you would integrate with email service (SendGrid, etc.)
      const messageId = `email_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

      // Simulate API call
      await this.simulateApiCall();

      return {
        success: true,
        messageId,
        deliveryStatus: 'sent',
        metadata: {
          provider: 'sendgrid',
          cost: 0.0001,
          size: message.body.length
        }
      };

    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }

  async getStatus(messageId: string): Promise<string> {
    // Simulate status check
    await this.simulateApiCall();
    return Math.random() > 0.05 ? 'delivered' : 'pending';
  }

  async isAvailable(): Promise<boolean> {
    return true;
  }

  private async simulateApiCall(): Promise<void> {
    await new Promise(resolve => setTimeout(resolve, 50 + Math.random() * 100));
  }
}

/**
 * Phone Provider Implementation
 */
class PhoneProvider implements ChannelProvider {
  type: ChannelType = ChannelType.PHONE;

  async send(recipient: any, message: any, options?: any): Promise<ChannelResult> {
    try {
      // Validate recipient has phone number
      if (!recipient.phone) {
        throw new Error('Recipient phone number is required');
      }

      // Here you would integrate with voice service (Twilio Voice, etc.)
      const messageId = `call_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

      // Simulate API call
      await this.simulateApiCall();

      return {
        success: true,
        messageId,
        deliveryStatus: 'sent',
        metadata: {
          provider: 'twilio_voice',
          cost: 0.015,
          duration: 30 // seconds
        }
      };

    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }

  async getStatus(messageId: string): Promise<string> {
    // Simulate status check
    await this.simulateApiCall();
    return Math.random() > 0.2 ? 'delivered' : 'pending';
  }

  async isAvailable(): Promise<boolean> {
    return true;
  }

  private async simulateApiCall(): Promise<void> {
    await new Promise(resolve => setTimeout(resolve, 200 + Math.random() * 300));
  }
}