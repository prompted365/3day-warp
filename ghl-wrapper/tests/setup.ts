// Test setup
import 'dotenv/config';

// Increase test timeout for integration tests
jest.setTimeout(30000);

// Mock console methods to reduce noise in tests
global.console = {
  ...console,
  log: jest.fn(),
  debug: jest.fn(),
  info: jest.fn(),
  warn: jest.fn(),
  error: jest.fn(),
};

// Global test utilities
global.createMockToken = () => ({
  access_token: 'mock-access-token',
  token_type: 'Bearer',
  expires_in: 86400,
  refresh_token: 'mock-refresh-token',
  scope: 'contacts.write opportunities.write',
  locationId: 'test-location',
  companyId: 'test-company',
  issuedAt: Date.now(),
  expiresAt: Date.now() + 86400000
});

global.createMockContact = (overrides = {}) => ({
  id: 'contact-123',
  locationId: 'test-location',
  firstName: 'John',
  lastName: 'Doe',
  email: 'john.doe@example.com',
  phone: '+1234567890',
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
  ...overrides
});

// Add custom matchers
expect.extend({
  toBeValidEmail(received: string) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const pass = emailRegex.test(received);
    return {
      pass,
      message: () => `expected ${received} to ${pass ? 'not ' : ''}be a valid email`
    };
  },
  toBeValidPhone(received: string) {
    const phoneRegex = /^\+?[\d\s\-\(\)]+$/;
    const pass = phoneRegex.test(received) && received.replace(/\D/g, '').length >= 10;
    return {
      pass,
      message: () => `expected ${received} to ${pass ? 'not ' : ''}be a valid phone number`
    };
  }
});

// TypeScript declarations for custom matchers
declare global {
  namespace jest {
    interface Matchers<R> {
      toBeValidEmail(): R;
      toBeValidPhone(): R;
    }
  }
  
  var createMockToken: () => any;
  var createMockContact: (overrides?: any) => any;
}