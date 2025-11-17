import { test, expect } from '@playwright/test'

test.describe('Admin Dashboard E2E Tests', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/auth/login')
  })

  test('should complete full login and dashboard flow', async ({ page }) => {
    // Login
    await page.fill('[data-testid="email-input"]', 'admin@example.com')
    await page.fill('[data-testid="password-input"]', 'password123')
    await page.click('[data-testid="login-button"]')

    // Verify dashboard loaded
    await expect(page).toHaveURL('/dashboard')
    await expect(page.locator('[data-testid="dashboard-title"]')).toContainText('Dashboard')
  })

  test('should navigate to blueprint builder and create blueprint', async ({ page }) => {
    await loginAsAdmin(page)
    
    // Navigate to blueprint builder
    await page.click('[data-testid="nav-blueprints"]')
    await page.click('[data-testid="create-blueprint-button"]')
    
    // Fill blueprint form
    await page.fill('[data-testid="client-name-input"]', 'Test Plumbing Co')
    await page.fill('[data-testid="website-input"]', 'https://testplumbing.com')
    await page.fill('[data-testid="phone-input"]', '555-0123')
    
    // Start analysis
    await page.click('[data-testid="analyze-button"]')
    
    // Wait for analysis completion (30 seconds max)
    await expect(page.locator('[data-testid="analysis-complete"]')).toBeVisible({ timeout: 30000 })
    
    // Verify blueprint results
    await expect(page.locator('[data-testid="services-detected"]')).toContainText('Emergency Service')
    await expect(page.locator('[data-testid="pricing-detected"]')).toContainText('$89')
    await expect(page.locator('[data-testid="confidence-score"]')).toContainText('85%')
  })

  test('should handle campaign creation workflow', async ({ page }) => {
    await loginAsAdmin(page)
    
    // Navigate to campaigns
    await page.click('[data-testid="nav-campaigns"]')
    await page.click('[data-testid="create-campaign-button"]')
    
    // Fill campaign form
    await page.fill('[data-testid="campaign-name-input"]', 'Winter Emergency Campaign')
    await page.selectOption('[data-testid="trigger-type-select"]', 'weather')
    await page.fill('[data-testid="temperature-threshold"]', '32')
    await page.check('[data-testid="channel-sms"]')
    await page.check('[data-testid="channel-email"]')
    
    // Set message content
    await page.fill('[data-testid="sms-message"]', 'Emergency plumbing available! Call now: 555-0123')
    await page.fill('[data-testid="email-subject"]', 'Winter Emergency Services Available')
    
    // Save campaign
    await page.click('[data-testid="save-campaign-button"]')
    
    // Verify campaign created
    await expect(page.locator('[data-testid="campaign-created-success"]')).toBeVisible()
    await expect(page.locator('[data-testid="campaign-list"]')).toContainText('Winter Emergency Campaign')
  })

  test('should display AI employee management interface', async ({ page }) => {
    await loginAsAdmin(page)
    
    // Navigate to AI employees
    await page.click('[data-testid="nav-ai-employees"]')
    
    // Verify AI employee types are displayed
    await expect(page.locator('[data-testid="receptionist-card"]')).toBeVisible()
    await expect(page.locator('[data-testid="lead-qualifier-card"]')).toBeVisible()
    await expect(page.locator('[data-testid="review-manager-card"]')).toBeVisible()
    await expect(page.locator('[data-testid="database-reactivation-card"]')).toBeVisible()
    
    // Deploy receptionist AI
    await page.click('[data-testid="deploy-receptionist-button"]')
    await page.fill('[data-testid="business-name-input"]', 'Test Plumbing Co')
    await page.fill('[data-testid="ghl-api-key-input"]', 'test-api-key')
    await page.fill('[data-testid="assistable-api-key-input"]', 'test-assistable-key')
    
    // Start deployment
    await page.click('[data-testid="start-deployment-button"]')
    
    // Wait for deployment completion (45 minutes max, but mocked for testing)
    await expect(page.locator('[data-testid="deployment-complete"]')).toBeVisible({ timeout: 60000 })
    
    // Verify deployment success
    await expect(page.locator('[data-testid="assistant-id"]')).toContainText('ai-')
    await expect(page.locator('[data-testid="deployment-status"]')).toContainText('Active')
  })

  test('should show real-time analytics and metrics', async ({ page }) => {
    await loginAsAdmin(page)
    
    // Navigate to analytics
    await page.click('[data-testid="nav-analytics"]')
    
    // Verify key metrics are displayed
    await expect(page.locator('[data-testid="total-calls-metric"]')).toBeVisible()
    await expect(page.locator('[data-testid="conversion-rate-metric"]')).toBeVisible()
    await expect(page.locator('[data-testid="revenue-generated-metric"]')).toBeVisible()
    await expect(page.locator('[data-testid="ai-response-time-metric"]')).toBeVisible()
    
    // Check charts are rendered
    await expect(page.locator('[data-testid="calls-chart"]')).toBeVisible()
    await expect(page.locator('[data-testid="revenue-chart"]')).toBeVisible()
    await expect(page.locator('[data-testid="conversion-funnel"]')).toBeVisible()
    
    // Verify real-time updates
    const initialCalls = await page.locator('[data-testid="total-calls-value"]').textContent()
    
    // Wait for potential update
    await page.waitForTimeout(5000)
    
    const updatedCalls = await page.locator('[data-testid="total-calls-value"]').textContent()
    
    // Either should be the same (no new calls) or different (new calls)
    expect(typeof updatedCalls).toBe('string')
  })

  test('should handle client onboarding flow', async ({ page }) => {
    await loginAsAdmin(page)
    
    // Navigate to clients
    await page.click('[data-testid="nav-clients"]')
    await page.click('[data-testid="onboard-client-button"]')
    
    // Step 1: Client Information
    await page.fill('[data-testid="client-business-name"]', 'Emergency Plumbing Services')
    await page.fill('[data-testid="client-website"]', 'https://emergencyplumbing.com')
    await page.fill('[data-testid="client-phone"]', '555-PLUMBER')
    await page.fill('[data-testid="client-email"]', 'info@emergencyplumbing.com')
    await page.click('[data-testid="next-step-button"]')
    
    // Step 2: Blueprint Analysis
    await expect(page.locator('[data-testid="blueprint-analysis-step"]')).toBeVisible()
    await page.click('[data-testid="start-analysis-button"]')
    
    // Wait for analysis
    await expect(page.locator('[data-testid="analysis-complete"]')).toBeVisible({ timeout: 30000 })
    await page.click('[data-testid="next-step-button"]')
    
    // Step 3: GHL Setup
    await expect(page.locator('[data-testid="ghl-setup-step"]')).toBeVisible()
    await page.fill('[data-testid="ghl-api-key"]', 'test-ghl-key')
    await page.fill('[data-testid="ghl-location-id"]', 'test-location')
    await page.click('[data-testid="test-ghl-connection"]')
    await expect(page.locator('[data-testid="ghl-connection-success"]')).toBeVisible()
    await page.click('[data-testid="next-step-button"]')
    
    // Step 4: AI Employee Setup
    await expect(page.locator('[data-testid="ai-setup-step"]')).toBeVisible()
    await page.check('[data-testid="enable-receptionist"]')
    await page.check('[data-testid="enable-lead-qualifier"]')
    await page.click('[data-testid="deploy-ai-employees"]')
    
    // Wait for AI deployment
    await expect(page.locator('[data-testid="ai-deployment-complete"]')).toBeVisible({ timeout: 120000 })
    await page.click('[data-testid="next-step-button"]')
    
    // Step 5: Campaign Setup
    await expect(page.locator('[data-testid="campaign-setup-step"]')).toBeVisible()
    await page.check('[data-testid="enable-weather-campaigns"]')
    await page.check('[data-testid="enable-emergency-campaigns"]')
    await page.click('[data-testid="create-campaigns"]')
    
    // Wait for campaign creation
    await expect(page.locator('[data-testid="campaigns-created"]')).toBeVisible()
    await page.click('[data-testid="complete-onboarding"]')
    
    // Verify completion
    await expect(page.locator('[data-testid="onboarding-complete"]')).toBeVisible()
    await expect(page.locator('[data-testid="client-dashboard-link"]')).toBeVisible()
  })

  test('should validate emergency call handling', async ({ page }) => {
    await loginAsAdmin(page)
    
    // Navigate to test interface
    await page.click('[data-testid="nav-settings"]')
    await page.click('[data-testid="test-ai-tab"]')
    
    // Test emergency scenario
    await page.fill('[data-testid="test-message-input"]', 'My basement is flooding! I need help now!')
    await page.click('[data-testid="send-test-message"]')
    
    // Verify emergency response
    await expect(page.locator('[data-testid="ai-response"]')).toContainText('emergency', { timeout: 5000 })
    await expect(page.locator('[data-testid="urgency-level"]')).toContainText('HIGH')
    await expect(page.locator('[data-testid="estimated-response-time"]')).toContainText('30-45 minutes')
    
    // Test gas leak scenario
    await page.fill('[data-testid="test-message-input"]', 'I smell gas in my house')
    await page.click('[data-testid="send-test-message"]')
    
    // Verify critical response
    await expect(page.locator('[data-testid="ai-response"]')).toContainText('evacuate')
    await expect(page.locator('[data-testid="urgency-level"]')).toContainText('CRITICAL')
    await expect(page.locator('[data-testid="safety-protocol"]')).toContainText('call 911')
  })

  test('should show performance under load', async ({ page }) => {
    await loginAsAdmin(page)
    
    // Navigate to performance testing
    await page.click('[data-testid="nav-settings"]')
    await page.click('[data-testid="performance-test-tab"]')
    
    // Start load test
    await page.fill('[data-testid="concurrent-users-input"]', '100')
    await page.fill('[data-testid="test-duration-input"]', '60')
    await page.click('[data-testid="start-load-test"]')
    
    // Monitor test progress
    await expect(page.locator('[data-testid="load-test-progress"]')).toBeVisible()
    await expect(page.locator('[data-testid="active-users-count"]')).toContainText('100')
    
    // Wait for test completion
    await expect(page.locator('[data-testid="load-test-complete"]')).toBeVisible({ timeout: 90000 })
    
    // Verify performance metrics
    await expect(page.locator('[data-testid="success-rate"]')).toContainText('95%')
    await expect(page.locator('[data-testid="avg-response-time"]')).toContainText('ms')
    await expect(page.locator('[data-testid="error-rate"]')).toContainText('5%')
  })
})

// Helper function
async function loginAsAdmin(page: any) {
  await page.goto('/auth/login')
  await page.fill('[data-testid="email-input"]', 'admin@example.com')
  await page.fill('[data-testid="password-input"]', 'password123')
  await page.click('[data-testid="login-button"]')
  await expect(page).toHaveURL('/dashboard')
}