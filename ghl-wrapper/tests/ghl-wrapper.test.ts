/**
 * Tests for GHL Wrapper
 */

import { GHLWrapper, createGHLWrapper } from '../src';
import { OAuthService } from '../src/auth';
import { APIClient } from '../src/api';
import { WebhookRouter } from '../src/webhooks';

// Mock dependencies
jest.mock('../src/auth');
jest.mock('../src/api');

describe('GHLWrapper', () => {
  let wrapper: GHLWrapper;
  const mockConfig = {
    companyId: 'test-company',
    locationId: 'test-location',
    oauth: {
      clientId: 'test-client-id',
      clientSecret: 'test-client-secret',
      redirectUri: 'http://localhost:3000/callback'
    }
  };

  beforeEach(() => {
    jest.clearAllMocks();
    wrapper = createGHLWrapper(mockConfig);
  });

  afterEach(async () => {
    await wrapper.destroy();
  });

  describe('Initialization', () => {
    it('should create wrapper instance with all services', () => {
      expect(wrapper).toBeInstanceOf(GHLWrapper);
      expect(wrapper.contacts).toBeDefined();
      expect(wrapper.opportunities).toBeDefined();
      expect(wrapper.calendars).toBeDefined();
      expect(wrapper.conversations).toBeDefined();
      expect(wrapper.forms).toBeDefined();
    });

    it('should initialize with auth code', async () => {
      const mockToken = {
        access_token: 'test-token',
        token_type: 'Bearer',
        expires_in: 86400,
        refresh_token: 'refresh-token',
        scope: 'contacts.write',
        locationId: 'test-location',
        companyId: 'test-company'
      };

      (OAuthService.prototype.exchangeCodeForToken as jest.Mock).mockResolvedValue(mockToken);

      await wrapper.initialize('auth-code');

      expect(OAuthService.prototype.exchangeCodeForToken).toHaveBeenCalledWith('auth-code');
    });

    it('should initialize without auth code', async () => {
      const mockToken = {
        access_token: 'test-token',
        token_type: 'Bearer',
        expires_in: 86400,
        refresh_token: 'refresh-token',
        scope: 'contacts.write',
        locationId: 'test-location',
        companyId: 'test-company'
      };

      (OAuthService.prototype.getLocationToken as jest.Mock).mockResolvedValue(mockToken);

      await wrapper.initialize();

      expect(OAuthService.prototype.getLocationToken).toHaveBeenCalledWith(
        'test-company',
        'test-location'
      );
    });
  });

  describe('OAuth Operations', () => {
    it('should get authorization URL', () => {
      const mockUrl = 'https://marketplace.leadconnectorhq.com/oauth/chooselocation?...';
      (OAuthService.prototype.getAuthorizationUrl as jest.Mock).mockReturnValue(mockUrl);

      const url = wrapper.getAuthorizationUrl('test-state');

      expect(OAuthService.prototype.getAuthorizationUrl).toHaveBeenCalledWith('test-state');
      expect(url).toBe(mockUrl);
    });

    it('should get auth state', () => {
      const mockState = {
        isAuthenticated: true,
        isExpired: false,
        expiresIn: 3600000
      };
      (OAuthService.prototype.getAuthState as jest.Mock).mockReturnValue(mockState);

      const state = wrapper.getAuthState();

      expect(OAuthService.prototype.getAuthState).toHaveBeenCalledWith(
        'test-company',
        'test-location'
      );
      expect(state).toEqual(mockState);
    });

    it('should refresh token', async () => {
      const mockToken = {
        access_token: 'new-token',
        token_type: 'Bearer',
        expires_in: 86400,
        refresh_token: 'new-refresh-token',
        scope: 'contacts.write',
        locationId: 'test-location',
        companyId: 'test-company'
      };

      (OAuthService.prototype.refreshToken as jest.Mock).mockResolvedValue(mockToken);

      const token = await wrapper.refreshToken('old-refresh-token');

      expect(OAuthService.prototype.refreshToken).toHaveBeenCalledWith('old-refresh-token');
      expect(token).toEqual(mockToken);
    });
  });

  describe('Webhook Operations', () => {
    it('should get webhook router', () => {
      const router = wrapper.getWebhookRouter();
      expect(router).toBeInstanceOf(WebhookRouter);
    });

    it('should get webhook middleware', () => {
      const middleware = wrapper.getWebhookMiddleware('/webhooks');
      expect(middleware).toBeDefined();
    });
  });

  describe('Rate Limiting', () => {
    it('should get rate limit stats', () => {
      const mockStats = {
        running: 5,
        queued: 10,
        dailyUsed: 1000,
        dailyRemaining: 199000,
        burstUsed: 20,
        burstRemaining: 80
      };

      (APIClient.prototype.getRateLimitStats as jest.Mock).mockReturnValue(mockStats);

      const stats = wrapper.getRateLimitStats();
      expect(stats).toEqual(mockStats);
    });
  });

  describe('Batch Operations', () => {
    it('should execute batch operations successfully', async () => {
      const mockContact = { id: 'contact-1', firstName: 'John', lastName: 'Doe' };
      const mockOpportunity = { id: 'opp-1', name: 'Test Deal' };

      // Mock service methods
      wrapper.contacts.getById = jest.fn().mockResolvedValue(mockContact);
      wrapper.opportunities.getById = jest.fn().mockResolvedValue(mockOpportunity);

      const results = await wrapper.batch([
        {
          service: 'contacts',
          method: 'getById',
          args: ['contact-1']
        },
        {
          service: 'opportunities',
          method: 'getById',
          args: ['opp-1']
        }
      ]);

      expect(results).toHaveLength(2);
      expect(results[0]).toEqual({ success: true, result: mockContact });
      expect(results[1]).toEqual({ success: true, result: mockOpportunity });
    });

    it('should handle batch operation errors', async () => {
      const error = new Error('Contact not found');
      wrapper.contacts.getById = jest.fn().mockRejectedValue(error);

      const results = await wrapper.batch([
        {
          service: 'contacts',
          method: 'getById',
          args: ['invalid-id']
        }
      ]);

      expect(results).toHaveLength(1);
      expect(results[0]).toEqual({ success: false, error });
    });
  });

  describe('Health Check', () => {
    it('should perform health check', async () => {
      // Mock auth state
      (OAuthService.prototype.getAuthState as jest.Mock).mockReturnValue({
        isAuthenticated: true,
        isExpired: false
      });

      // Mock service calls
      wrapper.contacts.search = jest.fn().mockResolvedValue({ data: [] });
      wrapper.opportunities.search = jest.fn().mockResolvedValue({ data: [] });
      wrapper.calendars.getCalendars = jest.fn().mockResolvedValue([]);
      wrapper.conversations.search = jest.fn().mockResolvedValue({ data: [] });
      wrapper.forms.getForms = jest.fn().mockResolvedValue([]);

      const health = await wrapper.healthCheck();

      expect(health.status).toBe('healthy');
      expect(health.auth).toBe(true);
      expect(health.services).toEqual({
        auth: true,
        contacts: true,
        opportunities: true,
        calendars: true,
        conversations: true,
        forms: true
      });
    });
  });

  describe('Event Forwarding', () => {
    it('should forward OAuth events', (done) => {
      wrapper.on('oauth:token:acquired', (token) => {
        expect(token).toEqual({ access_token: 'test' });
        done();
      });

      // Trigger OAuth event
      const oauthService = (wrapper as any).oauthService;
      oauthService.emit('token:acquired', { access_token: 'test' });
    });

    it('should forward API client events', (done) => {
      wrapper.on('api:request:start', (request) => {
        expect(request).toEqual({ method: 'GET', endpoint: '/test' });
        done();
      });

      // Trigger API event
      const apiClient = (wrapper as any).apiClient;
      apiClient.emit('request:start', { method: 'GET', endpoint: '/test' });
    });

    it('should forward webhook events', (done) => {
      wrapper.on('webhook:processed', (event) => {
        expect(event).toEqual({ eventType: 'contact.created' });
        done();
      });

      // Trigger webhook event
      const webhookRouter = (wrapper as any).webhookRouter;
      webhookRouter.emit('event:processed', { eventType: 'contact.created' });
    });
  });
});