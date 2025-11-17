/**
 * API-specific models for GHL API v2
 */

export interface APIConfig {
  baseUrl?: string;
  version?: string;
  timeout?: number;
  retryAttempts?: number;
  retryDelay?: number;
}

export interface APIRequest {
  method: HTTPMethod;
  endpoint: string;
  locationId: string;
  data?: any;
  params?: Record<string, any>;
  headers?: Record<string, string>;
}

export interface APIResponse<T = any> {
  data: T;
  status: number;
  headers: Record<string, string>;
}

export interface APIError {
  error: string;
  message: string;
  statusCode: number;
  details?: any;
  timestamp: string;
  path?: string;
  requestId?: string;
}

export type HTTPMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

export interface RateLimitInfo {
  limit: number;
  remaining: number;
  reset: number;
  retryAfter?: number;
}

export interface RequestConfig {
  maxRetries?: number;
  retryDelay?: number;
  timeout?: number;
  signal?: AbortSignal;
}

export interface BatchRequest<T> {
  requests: T[];
  concurrency?: number;
  stopOnError?: boolean;
}

export interface BatchResponse<T, R> {
  successful: Array<{ request: T; response: R }>;
  failed: Array<{ request: T; error: APIError }>;
}

export interface MCPResourceURI {
  type: string;
  locationId: string;
  resourceId?: string;
}

export interface MCPToolResponse<T = any> {
  uri: string;
  data: T;
  metadata?: Record<string, any>;
}