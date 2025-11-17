/**
 * Basic Usage Examples for GHL Wrapper
 */

import { createGHLWrapper, GHLWrapper } from '../src';
import { WebhookEventType, ContactSearchParams } from '../src/models';

// Example 1: Basic Setup and Initialization
async function basicSetup() {
  // Create wrapper instance
  const ghl = createGHLWrapper({
    companyId: process.env.GHL_COMPANY_ID!,
    locationId: process.env.GHL_LOCATION_ID!,
    oauth: {
      clientId: process.env.GHL_CLIENT_ID!,
      clientSecret: process.env.GHL_CLIENT_SECRET!,
      redirectUri: process.env.GHL_REDIRECT_URI!,
      scopes: ['contacts.write', 'opportunities.write', 'calendars.write']
    },
    webhooks: {
      secret: process.env.GHL_WEBHOOK_SECRET
    }
  });

  // Initialize with auth code (from OAuth flow)
  await ghl.initialize(process.env.GHL_AUTH_CODE);
  
  // Or initialize directly (if you have company/location access)
  await ghl.initialize();

  return ghl;
}

// Example 2: Contact Management
async function contactManagement(ghl: GHLWrapper) {
  // Create a contact
  const newContact = await ghl.contacts.create({
    firstName: 'John',
    lastName: 'Doe',
    email: 'john.doe@example.com',
    phone: '+1234567890',
    tags: ['new-lead', 'website'],
    customFields: {
      lead_source: 'Website Form',
      interest_level: 'High'
    }
  });
  console.log('Created contact:', newContact.id);

  // Search contacts
  const searchParams: ContactSearchParams = {
    email: 'john.doe@example.com',
    limit: 10
  };
  const searchResults = await ghl.contacts.search(searchParams);
  console.log(`Found ${searchResults.meta.total} contacts`);

  // Update contact
  await ghl.contacts.update(newContact.id, {
    id: newContact.id,
    tags: ['qualified-lead'],
    customFields: {
      last_contacted: new Date().toISOString()
    }
  });

  // Add tags
  await ghl.contacts.addTags(newContact.id, ['vip', 'priority']);

  // Create a note
  await ghl.contacts.createNote(
    newContact.id,
    'Initial contact made. Customer is interested in premium package.'
  );

  return newContact;
}

// Example 3: Opportunity Pipeline Management
async function opportunityManagement(ghl: GHLWrapper, contactId: string) {
  // Get pipelines
  const pipelines = await ghl.opportunities.getPipelines();
  const salesPipeline = pipelines.find(p => p.name === 'Sales Pipeline');
  
  if (!salesPipeline) {
    throw new Error('Sales pipeline not found');
  }

  // Create opportunity
  const opportunity = await ghl.opportunities.create({
    name: 'Premium Package Deal',
    pipelineId: salesPipeline.id,
    pipelineStageId: salesPipeline.stages[0].id, // First stage
    contactId: contactId,
    value: 5000,
    currency: 'USD',
    assignedTo: 'user-123',
    customFields: {
      expected_close_date: '2024-03-01',
      product_interest: 'Premium'
    }
  });

  // Move to next stage
  const nextStage = salesPipeline.stages[1];
  await ghl.opportunities.moveToStage(opportunity.id, nextStage.id);

  // Mark as won
  await ghl.opportunities.markAsWon(opportunity.id);

  // Get pipeline metrics
  const metrics = await ghl.opportunities.getPipelineMetrics(salesPipeline.id);
  console.log('Pipeline metrics:', metrics);

  return opportunity;
}

// Example 4: Calendar and Appointment Booking
async function appointmentBooking(ghl: GHLWrapper, contactId: string) {
  // Get calendars
  const calendars = await ghl.calendars.getCalendars();
  const consultationCalendar = calendars.find(c => c.name === 'Consultation Calendar');
  
  if (!consultationCalendar) {
    throw new Error('Consultation calendar not found');
  }

  // Check availability
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  
  const availability = await ghl.calendars.getAvailability(
    consultationCalendar.id,
    tomorrow.toISOString().split('T')[0]
  );

  // Find first available slot
  const availableSlot = availability.slots.find(slot => slot.available);
  if (!availableSlot) {
    throw new Error('No available slots');
  }

  // Book appointment
  const appointment = await ghl.calendars.createAppointment({
    calendarId: consultationCalendar.id,
    contactId: contactId,
    title: 'Product Consultation',
    startTime: availableSlot.startTime,
    endTime: availableSlot.endTime,
    timezone: 'America/New_York',
    notes: 'Discuss premium package features and pricing'
  });

  // Send reminder
  await ghl.calendars.sendReminder(appointment.id, 'both');

  return appointment;
}

// Example 5: Conversation Management
async function conversationManagement(ghl: GHLWrapper, contactId: string) {
  // Create or get conversation
  const conversation = await ghl.conversations.createOrGet(contactId, 'sms');

  // Send SMS
  await ghl.conversations.sendSMS(
    conversation.id,
    'Hi! Thanks for your interest. When would be a good time to discuss your needs?'
  );

  // Send email
  await ghl.conversations.sendEmail(
    conversation.id,
    'Thank you for reaching out. I wanted to follow up on your inquiry...',
    'Following up on your inquiry'
  );

  // Add internal note
  await ghl.conversations.addInternalNote(
    conversation.id,
    'Customer prefers SMS communication. Best time to reach: afternoons.'
  );

  // Assign to team member
  await ghl.conversations.assign(conversation.id, 'user-456');

  // Get unread count
  const unreadCount = await ghl.conversations.getUnreadCount({
    assignedTo: 'user-456'
  });
  console.log(`Unread conversations: ${unreadCount}`);

  return conversation;
}

// Example 6: Form Handling
async function formHandling(ghl: GHLWrapper) {
  // Get forms
  const forms = await ghl.forms.getForms();
  const contactForm = forms.find(f => f.name === 'Contact Form');
  
  if (!contactForm) {
    throw new Error('Contact form not found');
  }

  // Get form submissions
  const submissions = await ghl.forms.getSubmissions(contactForm.id, {
    limit: 10,
    createdAfter: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString() // Last 24 hours
  });

  console.log(`Found ${submissions.meta.total} submissions`);

  // Process each submission
  for (const submission of submissions.data) {
    // Create contact from submission
    if (submission.data.email) {
      const contact = await ghl.contacts.create({
        firstName: submission.data.firstName || '',
        lastName: submission.data.lastName || '',
        email: submission.data.email,
        phone: submission.data.phone,
        source: 'Website Form',
        tags: ['form-submission'],
        customFields: submission.data
      });

      console.log(`Created contact from form submission: ${contact.id}`);
    }
  }

  // Get form stats
  const stats = await ghl.forms.getFormStats(contactForm.id);
  console.log('Form conversion rate:', stats.conversionRate);

  return submissions;
}

// Example 7: Webhook Setup and Handling
async function webhookSetup(ghl: GHLWrapper) {
  const router = ghl.getWebhookRouter();

  // Add specific event handlers
  router.addRoute({
    eventType: 'contact.created',
    handler: async (event) => {
      console.log('New contact created:', event.payload.id);
      
      // Auto-assign to sales rep
      await ghl.contacts.update(event.payload.id, {
        id: event.payload.id,
        assignedTo: 'sales-rep-123'
      });
    }
  });

  // Handle opportunity stage changes
  router.addRoute({
    eventType: 'opportunity.stage.changed',
    handler: async (event) => {
      const { opportunityId, newStage, previousStage } = event.payload;
      console.log(`Opportunity ${opportunityId} moved from ${previousStage} to ${newStage}`);
      
      // Send notification when moved to "Proposal" stage
      if (newStage === 'proposal') {
        const opp = await ghl.opportunities.getById(opportunityId);
        await ghl.conversations.sendEmail(
          opp.contactId,
          'Your proposal is ready for review...',
          'Proposal Ready'
        );
      }
    }
  });

  // Handle appointment cancellations
  router.addRoute({
    eventType: 'appointment.cancelled',
    handler: async (event) => {
      const { appointmentId, contactId } = event.payload;
      console.log(`Appointment ${appointmentId} was cancelled`);
      
      // Create task for follow-up
      await ghl.contacts.createNote(
        contactId,
        'Appointment cancelled - needs follow-up'
      );
    }
  });

  // Use Express middleware
  const express = require('express');
  const app = express();
  app.use(ghl.getWebhookMiddleware('/webhooks'));
  
  return router;
}

// Example 8: Batch Operations
async function batchOperations(ghl: GHLWrapper) {
  // Batch create contacts
  const contactsToCreate = [
    { firstName: 'Alice', lastName: 'Smith', email: 'alice@example.com' },
    { firstName: 'Bob', lastName: 'Jones', email: 'bob@example.com' },
    { firstName: 'Carol', lastName: 'Williams', email: 'carol@example.com' }
  ];

  const bulkResult = await ghl.contacts.bulkCreate({
    contacts: contactsToCreate,
    skipDuplicates: true
  });

  console.log(`Created ${bulkResult.successful.length} contacts`);
  console.log(`Failed ${bulkResult.failed.length} contacts`);

  // Batch operations across services
  const batchResults = await ghl.batch([
    {
      service: 'contacts',
      method: 'getById',
      args: ['contact-123']
    },
    {
      service: 'opportunities',
      method: 'search',
      args: [{ status: 'open', limit: 5 }]
    },
    {
      service: 'calendars',
      method: 'getCalendars',
      args: []
    }
  ]);

  batchResults.forEach((result, index) => {
    if (result.success) {
      console.log(`Operation ${index} succeeded:`, result.result);
    } else {
      console.error(`Operation ${index} failed:`, result.error);
    }
  });
}

// Example 9: Error Handling and Monitoring
async function errorHandlingExample(ghl: GHLWrapper) {
  // Set up event listeners for monitoring
  ghl.on('api:request:error', ({ request, error }) => {
    console.error('API request failed:', {
      endpoint: request.endpoint,
      error: error.message
    });
  });

  ghl.on('ratelimit:daily:exceeded', ({ resetIn }) => {
    console.warn(`Daily rate limit exceeded. Resets in ${resetIn}ms`);
  });

  ghl.on('oauth:token:refreshed', (token) => {
    console.log('Token refreshed successfully');
  });

  // Try-catch for specific operations
  try {
    await ghl.contacts.getById('invalid-id');
  } catch (error: any) {
    if (error.statusCode === 404) {
      console.log('Contact not found');
    } else if (error.statusCode === 429) {
      console.log('Rate limited - waiting before retry');
    } else {
      console.error('Unexpected error:', error);
    }
  }

  // Health check
  const health = await ghl.healthCheck();
  console.log('System health:', health);
}

// Example 10: Advanced Features
async function advancedFeatures(ghl: GHLWrapper) {
  // Get rate limit stats
  const rateLimitStats = ghl.getRateLimitStats();
  console.log('Rate limit status:', {
    dailyUsed: rateLimitStats.dailyUsed,
    dailyRemaining: rateLimitStats.dailyRemaining
  });

  // Custom field management
  const contact = await ghl.contacts.getByEmail('test@example.com');
  if (contact) {
    await ghl.contacts.updateCustomField(
      contact.id,
      'lifetime_value',
      25000
    );
  }

  // Get opportunity forecast
  const forecast = await ghl.opportunities.getForecast({
    dateFrom: new Date().toISOString(),
    dateTo: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString() // 90 days
  });
  console.log('90-day forecast:', forecast);

  // Appointment statistics
  const appointmentStats = await ghl.calendars.getAppointmentStats({
    startDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(), // 30 days ago
    endDate: new Date().toISOString()
  });
  console.log('Appointment show rate:', appointmentStats.showRate + '%');

  // Conversation statistics
  const conversationStats = await ghl.conversations.getStats({
    startDate: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(), // 7 days ago
    endDate: new Date().toISOString()
  });
  console.log('Weekly conversation stats:', conversationStats);
}

// Main execution
async function main() {
  let ghl: GHLWrapper | null = null;
  
  try {
    // Initialize
    ghl = await basicSetup();
    console.log('GHL Wrapper initialized successfully');

    // Run examples
    const contact = await contactManagement(ghl);
    const opportunity = await opportunityManagement(ghl, contact.id);
    const appointment = await appointmentBooking(ghl, contact.id);
    const conversation = await conversationManagement(ghl, contact.id);
    await formHandling(ghl);
    await webhookSetup(ghl);
    await batchOperations(ghl);
    await errorHandlingExample(ghl);
    await advancedFeatures(ghl);

    console.log('All examples completed successfully');
  } catch (error) {
    console.error('Example failed:', error);
  } finally {
    // Clean up
    if (ghl) {
      await ghl.destroy();
    }
  }
}

// Run if executed directly
if (require.main === module) {
  main();
}

export {
  basicSetup,
  contactManagement,
  opportunityManagement,
  appointmentBooking,
  conversationManagement,
  formHandling,
  webhookSetup,
  batchOperations,
  errorHandlingExample,
  advancedFeatures
};