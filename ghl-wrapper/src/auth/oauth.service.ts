/**
 * OAuth 2.0 Service for GHL API v2
 * Implements two-step authentication: Agency → Location
 */

import axios, { AxiosInstance } from 'axios';
import { EventEmitter } from 'events';
import {
  OAuthConfig,
  TokenRequest,
  TokenResponse,
  LocationTokenRequest,
  AuthState,
  AuthError
} from '../models';

export class OAuthService extends EventEmitter {
  private config: OAuthConfig;
  private client: AxiosInstance;
  private tokenCache: Map<string, TokenResponse> = new Map();
  private refreshTimers: Map<string, NodeJS.Timeout> = new Map();

  constructor(config: OAuthConfig) {
    super();
    this.config = config;
    this.client = axios.create({
      baseURL: 'https://services.leadconnectorhq.com',
      timeout: 30000,
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded'
      }
    });
  }

  /**
   * Get the authorization URL for OAuth flow
   */
  getAuthorizationUrl(state?: string): string {
    const params = new URLSearchParams({
      response_type: 'code',
      client_id: this.config.clientId,
      redirect_uri: this.config.redirectUri,
      scope: this.config.scopes?.join(' ') || 'forms.readonly'
    });

    if (state) {
      params.append('state', state);
    }

    return `https://marketplace.leadconnectorhq.com/oauth/chooselocation?${params.toString()}`;
  }

  /**
   * Exchange authorization code for access token
   */
  async exchangeCodeForToken(code: string): Promise<TokenResponse> {
    try {
      const tokenRequest: TokenRequest = {
        grant_type: 'authorization_code',
        code,
        client_id: this.config.clientId,
        client_secret: this.config.clientSecret,
        redirect_uri: this.config.redirectUri
      };

      const response = await this.client.post<TokenResponse>(
        '/oauth/token',
        new URLSearchParams(tokenRequest as any)
      );

      const token = this.processTokenResponse(response.data);
      this.emit('token:acquired', token);
      return token;
    } catch (error) {
      this.handleAuthError(error);
      throw error;
    }
  }

  /**
   * Get location-specific token (two-step authentication)
   */
  async getLocationToken(companyId: string, locationId: string): Promise<TokenResponse> {
    const cacheKey = `${companyId}:${locationId}`;
    
    // Check cache first
    const cached = this.tokenCache.get(cacheKey);
    if (cached && !this.isTokenExpired(cached)) {
      return cached;
    }

    try {
      const payload: LocationTokenRequest = {
        companyId,
        locationId,
        user_type: 'Location'
      };

      const response = await this.client.post<TokenResponse>(
        '/oauth/locationToken',
        payload,
        {
          headers: {
            'Content-Type': 'application/json',
            'Version': '2021-04-15'
          }
        }
      );

      const token = this.processTokenResponse(response.data);
      
      // Cache the token
      this.tokenCache.set(cacheKey, token);
      
      // Set up automatic refresh
      this.scheduleTokenRefresh(cacheKey, token);
      
      this.emit('location:token:acquired', { locationId, token });
      return token;
    } catch (error) {
      this.handleAuthError(error);
      throw error;
    }
  }

  /**
   * Refresh an access token
   */
  async refreshToken(refreshToken: string): Promise<TokenResponse> {
    try {
      const tokenRequest: TokenRequest = {
        grant_type: 'refresh_token',
        refresh_token: refreshToken,
        client_id: this.config.clientId,
        client_secret: this.config.clientSecret
      };

      const response = await this.client.post<TokenResponse>(
        '/oauth/token',
        new URLSearchParams(tokenRequest as any)
      );

      const token = this.processTokenResponse(response.data);
      this.emit('token:refreshed', token);
      return token;
    } catch (error) {
      this.handleAuthError(error);
      throw error;
    }
  }

  /**
   * Get current auth state for a location
   */
  getAuthState(companyId: string, locationId: string): AuthState {
    const cacheKey = `${companyId}:${locationId}`;
    const token = this.tokenCache.get(cacheKey);

    if (!token) {
      return {
        isAuthenticated: false,
        isExpired: true
      };
    }

    const isExpired = this.isTokenExpired(token);
    const expiresIn = token.expiresAt ? Math.max(0, token.expiresAt - Date.now()) : undefined;

    return {
      token,
      isAuthenticated: true,
      isExpired,
      expiresIn
    };
  }

  /**
   * Clear token from cache
   */
  clearToken(companyId: string, locationId: string): void {
    const cacheKey = `${companyId}:${locationId}`;
    this.tokenCache.delete(cacheKey);
    
    const timer = this.refreshTimers.get(cacheKey);
    if (timer) {
      clearTimeout(timer);
      this.refreshTimers.delete(cacheKey);
    }
    
    this.emit('token:cleared', { companyId, locationId });
  }

  /**
   * Validate a token
   */
  async validateToken(token: string): Promise<boolean> {
    try {
      // Make a simple API call to validate the token
      const response = await axios.get('https://services.leadconnectorhq.com/locations/', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Version': '2021-04-15'
        }
      });
      
      return response.status === 200;
    } catch (error) {
      return false;
    }
  }

  /**
   * Process token response and add metadata
   */
  private processTokenResponse(token: TokenResponse): TokenResponse {
    const now = Date.now();
    return {
      ...token,
      issuedAt: now,
      expiresAt: now + (token.expires_in * 1000)
    };
  }

  /**
   * Check if token is expired
   */
  private isTokenExpired(token: TokenResponse): boolean {
    if (!token.expiresAt) return true;
    
    // Consider token expired 5 minutes before actual expiry
    const bufferTime = 5 * 60 * 1000;
    return Date.now() >= (token.expiresAt - bufferTime);
  }

  /**
   * Schedule automatic token refresh
   */
  private scheduleTokenRefresh(cacheKey: string, token: TokenResponse): void {
    // Clear existing timer
    const existingTimer = this.refreshTimers.get(cacheKey);
    if (existingTimer) {
      clearTimeout(existingTimer);
    }

    // Schedule refresh 30 minutes before expiry
    const refreshTime = (token.expires_in - 1800) * 1000;
    
    const timer = setTimeout(async () => {
      try {
        const [companyId, locationId] = cacheKey.split(':');
        const newToken = await this.refreshToken(token.refresh_token);
        
        // Update cache
        this.tokenCache.set(cacheKey, newToken);
        
        // Schedule next refresh
        this.scheduleTokenRefresh(cacheKey, newToken);
        
        this.emit('token:auto:refreshed', { companyId, locationId, token: newToken });
      } catch (error) {
        this.emit('token:auto:refresh:failed', { cacheKey, error });
      }
    }, refreshTime);

    this.refreshTimers.set(cacheKey, timer);
  }

  /**
   * Handle authentication errors
   */
  private handleAuthError(error: any): never {
    const authError: AuthError = {
      error: error.response?.data?.error || 'authentication_failed',
      error_description: error.response?.data?.error_description || error.message,
      error_uri: error.response?.data?.error_uri
    };

    this.emit('auth:error', authError);
    
    throw new Error(`OAuth Error: ${authError.error} - ${authError.error_description}`);
  }

  /**
   * Clean up resources
   */
  destroy(): void {
    // Clear all refresh timers
    this.refreshTimers.forEach(timer => clearTimeout(timer));
    this.refreshTimers.clear();
    
    // Clear token cache
    this.tokenCache.clear();
    
    // Remove all listeners
    this.removeAllListeners();
  }
}