/**
 * Common data models used across the GHL API
 */

export interface Pagination {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: {
    total: number;
    currentPage: number;
    totalPages: number;
    pageSize: number;
  };
}

export interface CustomField {
  id: string;
  key: string;
  value: any;
  type: 'text' | 'number' | 'date' | 'select' | 'multiselect' | 'textarea' | 'boolean';
}

export interface Address {
  address1?: string;
  address2?: string;
  city?: string;
  state?: string;
  postalCode?: string;
  country?: string;
}

export interface ErrorResponse {
  error: string;
  message: string;
  statusCode: number;
  timestamp: string;
  path?: string;
}

export interface Tag {
  id: string;
  name: string;
}

export interface Timestamps {
  createdAt: string;
  updatedAt: string;
}

export interface ResourceIdentifier {
  id: string;
  locationId: string;
}

export interface APIHeaders {
  'Authorization': string;
  'Version': string;
  'Content-Type': string;
  'Location-ID': string;
}