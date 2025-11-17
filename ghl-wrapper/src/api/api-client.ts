/**
 * Base API Client for GHL API v2
 * Implements retry logic, error handling, and automatic token refresh
 */

import axios, { AxiosInstance, AxiosError, AxiosRequestConfig } from 'axios';
import axiosRetry from 'axios-retry';
import { EventEmitter } from 'events';
import { OAuthService } from '../auth';
import { RateLimiterFactory } from '../utils';
import {
  APIConfig,
  APIRequest,
  APIResponse,
  APIError,
  HTTPMethod,
  TokenResponse,
  RequestConfig
} from '../models';

export interface APIClientOptions extends APIConfig {
  locationId: string;
  companyId: string;
  oauthService: OAuthService;
  onTokenRefresh?: (token: TokenResponse) => void;
}

export class APIClient extends EventEmitter {
  private client: AxiosInstance;
  private locationId: string;
  private companyId: string;
  private oauthService: OAuthService;
  private currentToken?: TokenResponse;
  private refreshPromise?: Promise<TokenResponse>;
  private rateLimiter;

  constructor(options: APIClientOptions) {
    super();
    
    this.locationId = options.locationId;
    this.companyId = options.companyId;
    this.oauthService = options.oauthService;
    
    // Get rate limiter for this location
    this.rateLimiter = RateLimiterFactory.getLimiter(this.locationId);
    
    // Create axios instance
    this.client = axios.create({
      baseURL: options.baseUrl || 'https://services.leadconnectorhq.com',
      timeout: options.timeout || 30000,
      headers: {
        'Content-Type': 'application/json',
        'Version': options.version || '2021-04-15'
      }
    });

    // Configure retry logic
    axiosRetry(this.client, {
      retries: options.retryAttempts || 3,
      retryDelay: (retryCount) => {
        const delay = options.retryDelay || 1000;
        return retryCount * delay;
      },
      retryCondition: (error) => {
        // Retry on network errors and 5xx errors
        return axiosRetry.isNetworkOrIdempotentRequestError(error) ||
               (error.response?.status ?? 0) >= 500 ||
               error.response?.status === 429; // Rate limit
      },
      onRetry: (retryCount, error) => {
        this.emit('request:retry', { retryCount, error });
      }
    });

    // Add request interceptor for authentication
    this.client.interceptors.request.use(
      async (config) => {
        await this.ensureAuthenticated();
        
        if (this.currentToken) {
          config.headers['Authorization'] = `Bearer ${this.currentToken.access_token}`;
        }
        
        // Always include location ID
        config.headers['Location-ID'] = this.locationId;
        
        return config;
      },
      (error) => Promise.reject(error)
    );

    // Add response interceptor for error handling
    this.client.interceptors.response.use(
      (response) => response,
      async (error) => {
        if (error.response?.status === 401) {
          // Token expired, try to refresh
          await this.refreshToken();
          
          // Retry the original request
          const config = error.config;
          config.headers['Authorization'] = `Bearer ${this.currentToken?.access_token}`;
          return this.client.request(config);
        }
        
        return Promise.reject(this.transformError(error));
      }
    );

    // Handle token refresh callback
    if (options.onTokenRefresh) {
      this.on('token:refreshed', options.onTokenRefresh);
    }
  }

  /**
   * Make an API request with rate limiting
   */
  async request<T = any>(
    method: HTTPMethod,
    endpoint: string,
    data?: any,
    config?: RequestConfig
  ): Promise<APIResponse<T>> {
    const request: APIRequest = {
      method,
      endpoint,
      locationId: this.locationId,
      data
    };

    this.emit('request:start', request);

    try {
      // Apply rate limiting
      const response = await this.rateLimiter.schedule(
        async () => {
          const axiosConfig: AxiosRequestConfig = {
            method,
            url: endpoint,
            data,
            signal: config?.signal,
            timeout: config?.timeout,
            maxRedirects: 0
          };

          if (config?.maxRetries !== undefined) {
            axiosConfig['axios-retry'] = {
              retries: config.maxRetries
            };
          }

          return await this.client.request<T>(axiosConfig);
        },
        this.getRequestPriority(method, endpoint)
      );

      const apiResponse: APIResponse<T> = {
        data: response.data,
        status: response.status,
        headers: response.headers as Record<string, string>
      };

      this.emit('request:success', { request, response: apiResponse });
      return apiResponse;

    } catch (error) {
      this.emit('request:error', { request, error });
      throw error;
    }
  }

  /**
   * GET request
   */
  async get<T = any>(endpoint: string, params?: any, config?: RequestConfig): Promise<T> {
    const response = await this.request<T>('GET', endpoint, { params }, config);
    return response.data;
  }

  /**
   * POST request
   */
  async post<T = any>(endpoint: string, data?: any, config?: RequestConfig): Promise<T> {
    const response = await this.request<T>('POST', endpoint, data, config);
    return response.data;
  }

  /**
   * PUT request
   */
  async put<T = any>(endpoint: string, data?: any, config?: RequestConfig): Promise<T> {
    const response = await this.request<T>('PUT', endpoint, data, config);
    return response.data;
  }

  /**
   * PATCH request
   */
  async patch<T = any>(endpoint: string, data?: any, config?: RequestConfig): Promise<T> {
    const response = await this.request<T>('PATCH', endpoint, data, config);
    return response.data;
  }

  /**
   * DELETE request
   */
  async delete<T = any>(endpoint: string, config?: RequestConfig): Promise<T> {
    const response = await this.request<T>('DELETE', endpoint, undefined, config);
    return response.data;
  }

  /**
   * Batch requests
   */
  async batch<T = any>(
    requests: Array<{
      method: HTTPMethod;
      endpoint: string;
      data?: any;
    }>,
    options?: {
      concurrency?: number;
      stopOnError?: boolean;
    }
  ): Promise<Array<{ success: boolean; data?: T; error?: APIError }>> {
    const results: Array<{ success: boolean; data?: T; error?: APIError }> = [];
    
    const batches = this.chunkArray(requests, options?.concurrency || 5);
    
    for (const batch of batches) {
      const batchPromises = batch.map(async (req) => {
        try {
          const response = await this.request<T>(req.method, req.endpoint, req.data);
          return { success: true, data: response.data };
        } catch (error) {
          const apiError = error as APIError;
          if (options?.stopOnError) {
            throw apiError;
          }
          return { success: false, error: apiError };
        }
      });
      
      const batchResults = await Promise.all(batchPromises);
      results.push(...batchResults);
    }
    
    return results;
  }

  /**
   * Ensure we have a valid token
   */
  private async ensureAuthenticated(): Promise<void> {
    if (!this.currentToken || this.isTokenExpired(this.currentToken)) {
      await this.refreshToken();
    }
  }

  /**
   * Refresh the access token
   */
  private async refreshToken(): Promise<void> {
    // Prevent multiple simultaneous refresh attempts
    if (this.refreshPromise) {
      await this.refreshPromise;
      return;
    }

    this.refreshPromise = (async () => {
      try {
        const token = await this.oauthService.getLocationToken(
          this.companyId,
          this.locationId
        );
        
        this.currentToken = token;
        this.emit('token:refreshed', token);
        
        return token;
      } finally {
        this.refreshPromise = undefined;
      }
    })();

    await this.refreshPromise;
  }

  /**
   * Check if token is expired
   */
  private isTokenExpired(token: TokenResponse): boolean {
    if (!token.expiresAt) return true;
    
    // Consider expired 5 minutes before actual expiry
    const bufferTime = 5 * 60 * 1000;
    return Date.now() >= (token.expiresAt - bufferTime);
  }

  /**
   * Transform axios error to API error
   */
  private transformError(error: AxiosError): APIError {
    const apiError: APIError = {
      error: error.code || 'api_error',
      message: error.message,
      statusCode: error.response?.status || 0,
      timestamp: new Date().toISOString()
    };

    if (error.response?.data) {
      const data = error.response.data as any;
      apiError.message = data.message || data.error || apiError.message;
      apiError.details = data;
    }

    if (error.config?.url) {
      apiError.path = error.config.url;
    }

    // Add request ID if available
    const requestId = error.response?.headers['x-request-id'];
    if (requestId) {
      apiError.requestId = requestId;
    }

    return apiError;
  }

  /**
   * Get request priority for rate limiter
   */
  private getRequestPriority(method: HTTPMethod, endpoint: string): number {
    // Higher priority for critical operations
    if (method === 'POST' && endpoint.includes('/appointments')) return 10;
    if (method === 'POST' && endpoint.includes('/conversations')) return 9;
    if (method === 'GET' && endpoint.includes('/contacts')) return 8;
    if (method === 'PUT' || method === 'PATCH') return 7;
    if (method === 'POST') return 6;
    if (method === 'GET') return 5;
    return 3;
  }

  /**
   * Chunk array into smaller arrays
   */
  private chunkArray<T>(array: T[], size: number): T[][] {
    const chunks: T[][] = [];
    for (let i = 0; i < array.length; i += size) {
      chunks.push(array.slice(i, i + size));
    }
    return chunks;
  }

  /**
   * Get current rate limit stats
   */
  getRateLimitStats() {
    return this.rateLimiter.getStats();
  }

  /**
   * Update client configuration
   */
  updateConfig(config: Partial<APIConfig>): void {
    if (config.baseUrl) {
      this.client.defaults.baseURL = config.baseUrl;
    }
    if (config.timeout) {
      this.client.defaults.timeout = config.timeout;
    }
    if (config.version) {
      this.client.defaults.headers['Version'] = config.version;
    }
  }

  /**
   * Destroy the client and clean up resources
   */
  async destroy(): Promise<void> {
    await RateLimiterFactory.removeLimiter(this.locationId);
    this.removeAllListeners();
  }
}

/**
 * API Client Factory
 */
export class APIClientFactory {
  private static clients: Map<string, APIClient> = new Map();

  /**
   * Get or create an API client for a location
   */
  static getClient(
    locationId: string,
    options: APIClientOptions
  ): APIClient {
    const key = `${options.companyId}:${locationId}`;
    let client = this.clients.get(key);
    
    if (!client) {
      client = new APIClient(options);
      this.clients.set(key, client);
    }
    
    return client;
  }

  /**
   * Remove a client
   */
  static async removeClient(companyId: string, locationId: string): Promise<void> {
    const key = `${companyId}:${locationId}`;
    const client = this.clients.get(key);
    
    if (client) {
      await client.destroy();
      this.clients.delete(key);
    }
  }

  /**
   * Get all active clients
   */
  static getActiveClients(): Map<string, APIClient> {
    return new Map(this.clients);
  }

  /**
   * Destroy all clients
   */
  static async destroyAll(): Promise<void> {
    const promises = Array.from(this.clients.values()).map(client => client.destroy());
    await Promise.all(promises);
    this.clients.clear();
  }
}