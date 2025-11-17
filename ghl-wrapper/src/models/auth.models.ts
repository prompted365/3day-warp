/**
 * Authentication models for GHL OAuth 2.0
 */

export interface OAuthConfig {
  clientId: string;
  clientSecret: string;
  redirectUri: string;
  scopes?: string[];
}

export interface AuthorizationRequest {
  companyId: string;
  locationId?: string;
}

export interface TokenRequest {
  grant_type: 'authorization_code' | 'refresh_token';
  code?: string;
  refresh_token?: string;
  client_id: string;
  client_secret: string;
  redirect_uri?: string;
}

export interface TokenResponse {
  access_token: string;
  token_type: string;
  expires_in: number;
  refresh_token: string;
  scope: string;
  locationId: string;
  companyId: string;
  issuedAt?: number;
  expiresAt?: number;
}

export interface LocationTokenRequest {
  companyId: string;
  locationId: string;
  user_type: 'Location' | 'Company';
}

export interface AuthState {
  token?: TokenResponse;
  isAuthenticated: boolean;
  isExpired: boolean;
  expiresIn?: number;
}

export interface AuthError {
  error: string;
  error_description?: string;
  error_uri?: string;
}