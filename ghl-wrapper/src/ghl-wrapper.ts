/**
 * Main GHL Wrapper class
 * Provides a unified interface to all GHL API v2 services
 */

import { EventEmitter } from 'events';
import { OAuthService } from './auth';
import { APIClient, APIClientFactory } from './api';
import { RateLimiterFactory } from './utils';
import { WebhookRouter } from './webhooks';
import {
  ContactService,
  OpportunityService,
  CalendarService,
  ConversationService,
  FormService
} from './services';
import {
  OAuthConfig,
  TokenResponse,
  APIConfig,
  WebhookRouterConfig
} from './models';

export interface GHLWrapperOptions {
  companyId: string;
  locationId: string;
  oauth: OAuthConfig;
  api?: APIConfig;
  webhooks?: {
    secret?: string;
    config?: WebhookRouterConfig;
  };
  autoRefreshToken?: boolean;
}

export class GHLWrapper extends EventEmitter {
  private companyId: string;
  private locationId: string;
  private oauthService: OAuthService;
  private apiClient: APIClient;
  private webhookRouter: WebhookRouter;
  
  // Services
  public contacts: ContactService;
  public opportunities: OpportunityService;
  public calendars: CalendarService;
  public conversations: ConversationService;
  public forms: FormService;

  constructor(options: GHLWrapperOptions) {
    super();
    
    this.companyId = options.companyId;
    this.locationId = options.locationId;
    
    // Initialize OAuth service
    this.oauthService = new OAuthService(options.oauth);
    
    // Initialize API client
    this.apiClient = APIClientFactory.getClient(this.locationId, {
      locationId: this.locationId,
      companyId: this.companyId,
      oauthService: this.oauthService,
      ...options.api,
      onTokenRefresh: options.autoRefreshToken !== false ? 
        (token) => this.emit('token:refreshed', token) : undefined
    });
    
    // Initialize webhook router
    this.webhookRouter = new WebhookRouter(options.webhooks?.config);
    if (options.webhooks?.secret) {
      this.webhookRouter.setSecret(options.webhooks.secret);
    }
    
    // Initialize services
    this.contacts = new ContactService(this.apiClient);
    this.opportunities = new OpportunityService(this.apiClient);
    this.calendars = new CalendarService(this.apiClient);
    this.conversations = new ConversationService(this.apiClient);
    this.forms = new FormService(this.apiClient);
    
    // Forward events
    this.setupEventForwarding();
  }

  /**
   * Initialize the wrapper with authentication
   */
  async initialize(authCode?: string): Promise<void> {
    try {
      let token: TokenResponse;
      
      if (authCode) {
        // Exchange code for token
        token = await this.oauthService.exchangeCodeForToken(authCode);
      } else {
        // Get location token directly
        token = await this.oauthService.getLocationToken(
          this.companyId,
          this.locationId
        );
      }
      
      this.emit('initialized', { token });
    } catch (error) {
      this.emit('initialization:error', error);
      throw error;
    }
  }

  /**
   * Get OAuth authorization URL
   */
  getAuthorizationUrl(state?: string): string {
    return this.oauthService.getAuthorizationUrl(state);
  }

  /**
   * Get current authentication state
   */
  getAuthState() {
    return this.oauthService.getAuthState(this.companyId, this.locationId);
  }

  /**
   * Refresh the access token
   */
  async refreshToken(refreshToken: string): Promise<TokenResponse> {
    return await this.oauthService.refreshToken(refreshToken);
  }

  /**
   * Get webhook router
   */
  getWebhookRouter(): WebhookRouter {
    return this.webhookRouter;
  }

  /**
   * Get webhook Express middleware
   */
  getWebhookMiddleware(path?: string) {
    return this.webhookRouter.middleware(path);
  }

  /**
   * Get rate limit statistics
   */
  getRateLimitStats() {
    return this.apiClient.getRateLimitStats();
  }

  /**
   * Get rate limiter for direct access
   */
  getRateLimiter() {
    return RateLimiterFactory.getLimiter(this.locationId);
  }

  /**
   * Batch operations across services
   */
  async batch<T = any>(operations: Array<{
    service: 'contacts' | 'opportunities' | 'calendars' | 'conversations' | 'forms';
    method: string;
    args: any[];
  }>): Promise<Array<{ success: boolean; result?: T; error?: Error }>> {
    const results: Array<{ success: boolean; result?: T; error?: Error }> = [];
    
    for (const op of operations) {
      try {
        const service = this[op.service] as any;
        const method = service[op.method];
        
        if (typeof method !== 'function') {
          throw new Error(`Method ${op.method} not found on ${op.service} service`);
        }
        
        const result = await method.apply(service, op.args);
        results.push({ success: true, result });
      } catch (error) {
        results.push({ success: false, error: error as Error });
      }
    }
    
    return results;
  }

  /**
   * Health check
   */
  async healthCheck(): Promise<{
    status: 'healthy' | 'unhealthy';
    services: Record<string, boolean>;
    auth: boolean;
    rateLimit: any;
  }> {
    const checks = {
      auth: false,
      contacts: false,
      opportunities: false,
      calendars: false,
      conversations: false,
      forms: false
    };
    
    // Check auth
    try {
      const authState = this.getAuthState();
      checks.auth = authState.isAuthenticated && !authState.isExpired;
    } catch (error) {
      checks.auth = false;
    }
    
    // Check services (lightweight operations)
    const serviceChecks = [
      { name: 'contacts', check: () => this.contacts.search({ limit: 1 }) },
      { name: 'opportunities', check: () => this.opportunities.search({ limit: 1 }) },
      { name: 'calendars', check: () => this.calendars.getCalendars() },
      { name: 'conversations', check: () => this.conversations.search({ limit: 1 }) },
      { name: 'forms', check: () => this.forms.getForms({ limit: 1 }) }
    ];
    
    await Promise.all(
      serviceChecks.map(async ({ name, check }) => {
        try {
          await check();
          checks[name as keyof typeof checks] = true;
        } catch (error) {
          checks[name as keyof typeof checks] = false;
        }
      })
    );
    
    const allHealthy = Object.values(checks).every(v => v === true);
    
    return {
      status: allHealthy ? 'healthy' : 'unhealthy',
      services: checks,
      auth: checks.auth,
      rateLimit: this.getRateLimitStats()
    };
  }

  /**
   * Setup event forwarding
   */
  private setupEventForwarding(): void {
    // Forward OAuth events
    this.oauthService.on('token:acquired', (token) => 
      this.emit('oauth:token:acquired', token));
    this.oauthService.on('token:refreshed', (token) => 
      this.emit('oauth:token:refreshed', token));
    this.oauthService.on('auth:error', (error) => 
      this.emit('oauth:error', error));
    
    // Forward API client events
    this.apiClient.on('request:start', (request) => 
      this.emit('api:request:start', request));
    this.apiClient.on('request:success', (data) => 
      this.emit('api:request:success', data));
    this.apiClient.on('request:error', (data) => 
      this.emit('api:request:error', data));
    this.apiClient.on('request:retry', (data) => 
      this.emit('api:request:retry', data));
    
    // Forward webhook events
    this.webhookRouter.on('webhook:error', (error) => 
      this.emit('webhook:error', error));
    this.webhookRouter.on('event:processed', (event) => 
      this.emit('webhook:processed', event));
    this.webhookRouter.on('event:failed', (data) => 
      this.emit('webhook:failed', data));
    
    // Forward rate limiter events
    const rateLimiter = this.getRateLimiter();
    rateLimiter.on('daily:limit:exceeded', (data) => 
      this.emit('ratelimit:daily:exceeded', data));
    rateLimiter.on('burst:depleted', (stats) => 
      this.emit('ratelimit:burst:depleted', stats));
  }

  /**
   * Destroy the wrapper and clean up resources
   */
  async destroy(): Promise<void> {
    await APIClientFactory.removeClient(this.companyId, this.locationId);
    await RateLimiterFactory.removeLimiter(this.locationId);
    this.oauthService.destroy();
    this.webhookRouter.clear();
    this.removeAllListeners();
  }
}

/**
 * Factory function to create GHL wrapper instance
 */
export function createGHLWrapper(options: GHLWrapperOptions): GHLWrapper {
  return new GHLWrapper(options);
}

// Export types and utilities
export * from './models';
export * from './auth';
export * from './api';
export * from './utils';
export * from './webhooks';
export * from './services';