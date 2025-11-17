# GoHighLevel API v2 Wrapper

Production-ready TypeScript wrapper for GoHighLevel API v2 with OAuth 2.0 authentication, rate limiting, webhook routing, and comprehensive error handling.

## Features

- **OAuth 2.0 Authentication**: Full two-step authentication flow (Agency → Location)
- **Rate Limiting**: Built-in rate limiting (100 requests/10s, 200k/day)
- **Webhook Router**: Handle multiple webhook events with single URL
- **Auto Retry**: Automatic retry with exponential backoff
- **Token Management**: Automatic token refresh
- **Type Safety**: Full TypeScript support with comprehensive interfaces
- **Error Handling**: Standardized error responses
- **Event System**: Rich event emitter for monitoring
- **Batch Operations**: Execute multiple operations efficiently

## Installation

```bash
npm install @golf-team/ghl-wrapper
```

## Quick Start

```typescript
import { createGHLWrapper } from '@golf-team/ghl-wrapper';

// Create wrapper instance
const ghl = createGHLWrapper({
  companyId: 'your-company-id',
  locationId: 'your-location-id',
  oauth: {
    clientId: 'your-client-id',
    clientSecret: 'your-client-secret',
    redirectUri: 'http://localhost:3000/callback'
  }
});

// Initialize
await ghl.initialize();

// Use services
const contact = await ghl.contacts.create({
  firstName: 'John',
  lastName: 'Doe',
  email: 'john@example.com'
});
```

## OAuth Setup

### 1. Get Authorization URL

```typescript
const authUrl = ghl.getAuthorizationUrl('optional-state');
// Redirect user to authUrl
```

### 2. Exchange Code for Token

```typescript
// After user authorizes and you receive the code
await ghl.initialize(authorizationCode);
```

### 3. Direct Location Access

```typescript
// If you have agency access
await ghl.initialize(); // Will get location token directly
```

## Services

### Contacts

```typescript
// Create contact
const contact = await ghl.contacts.create({
  firstName: 'Jane',
  lastName: 'Smith',
  email: 'jane@example.com',
  phone: '+1234567890',
  tags: ['new-lead']
});

// Search contacts
const results = await ghl.contacts.search({
  email: 'jane@example.com',
  limit: 10
});

// Update contact
await ghl.contacts.update(contactId, {
  tags: ['qualified-lead']
});

// Add tags
await ghl.contacts.addTags(contactId, ['vip', 'priority']);
```

### Opportunities

```typescript
// Create opportunity
const opportunity = await ghl.opportunities.create({
  name: 'Big Deal',
  pipelineId: 'pipeline-id',
  pipelineStageId: 'stage-id',
  contactId: 'contact-id',
  value: 10000
});

// Move to different stage
await ghl.opportunities.moveToStage(opportunityId, newStageId);

// Mark as won
await ghl.opportunities.markAsWon(opportunityId);
```

### Calendar & Appointments

```typescript
// Get available slots
const slots = await ghl.calendars.getAvailableSlots(
  calendarId,
  startDate,
  endDate
);

// Book appointment
const appointment = await ghl.calendars.createAppointment({
  calendarId: 'calendar-id',
  contactId: 'contact-id',
  startTime: '2024-01-15T10:00:00Z',
  endTime: '2024-01-15T11:00:00Z'
});

// Cancel appointment
await ghl.calendars.cancelAppointment(appointmentId, 'Reason');
```

### Conversations

```typescript
// Send SMS
await ghl.conversations.sendSMS(
  conversationId,
  'Hello! How can I help you?'
);

// Send email
await ghl.conversations.sendEmail(
  conversationId,
  'Email body content',
  'Email subject'
);

// Add internal note
await ghl.conversations.addInternalNote(
  conversationId,
  'Customer prefers morning calls'
);
```

### Forms

```typescript
// Get form submissions
const submissions = await ghl.forms.getSubmissions(formId, {
  limit: 20,
  createdAfter: '2024-01-01'
});

// Process submissions
for (const submission of submissions.data) {
  console.log(submission.data);
}
```

## Webhook Handling

```typescript
const router = ghl.getWebhookRouter();

// Add event handlers
router.addRoute({
  eventType: 'contact.created',
  handler: async (event) => {
    console.log('New contact:', event.payload);
  }
});

router.addRoute({
  eventType: ['appointment.created', 'appointment.updated'],
  handler: async (event) => {
    console.log('Appointment event:', event);
  },
  filter: (event) => event.locationId === 'specific-location'
});

// Express middleware
app.use(ghl.getWebhookMiddleware('/webhooks'));
```

## Rate Limiting

```typescript
// Get current stats
const stats = ghl.getRateLimitStats();
console.log(`Daily remaining: ${stats.dailyRemaining}`);

// Listen for rate limit events
ghl.on('ratelimit:daily:exceeded', ({ resetIn }) => {
  console.log(`Rate limit exceeded. Resets in ${resetIn}ms`);
});
```

## Error Handling

```typescript
try {
  await ghl.contacts.getById('invalid-id');
} catch (error) {
  if (error.statusCode === 404) {
    console.log('Contact not found');
  } else if (error.statusCode === 429) {
    console.log('Rate limited');
  }
}

// Global error handling
ghl.on('api:request:error', ({ request, error }) => {
  console.error(`API error on ${request.endpoint}:`, error);
});
```

## Events

The wrapper emits various events for monitoring:

- `oauth:token:acquired` - New token acquired
- `oauth:token:refreshed` - Token refreshed
- `api:request:start` - API request started
- `api:request:success` - API request succeeded
- `api:request:error` - API request failed
- `ratelimit:daily:exceeded` - Daily limit exceeded
- `webhook:processed` - Webhook processed successfully

## Advanced Features

### Batch Operations

```typescript
const results = await ghl.batch([
  {
    service: 'contacts',
    method: 'getById',
    args: ['contact-123']
  },
  {
    service: 'opportunities',
    method: 'search',
    args: [{ status: 'open' }]
  }
]);
```

### Health Check

```typescript
const health = await ghl.healthCheck();
console.log('System status:', health.status);
console.log('Service health:', health.services);
```

### Custom Rate Limits

```typescript
const rateLimiter = ghl.getRateLimiter();
rateLimiter.updateLimits({
  maxBurst: 50,      // Reduce burst limit
  maxDaily: 100000   // Reduce daily limit
});
```

## Configuration

### Full Options

```typescript
const ghl = createGHLWrapper({
  companyId: 'company-id',
  locationId: 'location-id',
  oauth: {
    clientId: 'client-id',
    clientSecret: 'client-secret',
    redirectUri: 'http://localhost:3000/callback',
    scopes: ['contacts.write', 'opportunities.write']
  },
  api: {
    baseUrl: 'https://services.leadconnectorhq.com',
    version: '2021-04-15',
    timeout: 30000,
    retryAttempts: 3,
    retryDelay: 1000
  },
  webhooks: {
    secret: 'webhook-secret',
    config: {
      routes: [...],
      defaultHandler: async (event) => {},
      errorHandler: async (error, event) => {}
    }
  },
  autoRefreshToken: true
});
```

## Environment Variables

```env
GHL_COMPANY_ID=your-company-id
GHL_LOCATION_ID=your-location-id
GHL_CLIENT_ID=your-client-id
GHL_CLIENT_SECRET=your-client-secret
GHL_REDIRECT_URI=http://localhost:3000/callback
GHL_WEBHOOK_SECRET=your-webhook-secret
```

## Testing

```bash
# Run tests
npm test

# Run with coverage
npm run test:coverage

# Run specific test
npm test -- --testNamePattern="ContactService"
```

## Requirements

- Node.js 14+
- TypeScript 4.5+
- GoHighLevel API v2 access
- OAuth 2.0 credentials

## License

MIT