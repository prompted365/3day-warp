/**
 * GoHighLevel API v2 Wrapper
 * Production-ready implementation with OAuth 2.0
 * 
 * @module @golf-team/ghl-wrapper
 */

export * from './ghl-wrapper';

// Re-export specific modules for direct access
export * from './models';
export * from './auth';
export * from './api';
export * from './utils';
export * from './webhooks';
export * from './services';

// Default export
import { GHLWrapper } from './ghl-wrapper';
export default GHLWrapper;