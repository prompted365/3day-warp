import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { Toaster } from '@/components/ui/toaster'

// Layouts
import { DashboardLayout } from '@/layouts/DashboardLayout'
import { AuthLayout } from '@/layouts/AuthLayout'

// Pages
import { LoginPage } from '@/pages/auth/LoginPage'
import { DashboardPage } from '@/pages/DashboardPage'
import { CampaignsPage } from '@/pages/campaigns/CampaignsPage'
import { CampaignBuilderPage } from '@/pages/campaigns/CampaignBuilderPage'
import { BlueprintsPage } from '@/pages/blueprints/BlueprintsPage'
import { BlueprintBuilderPage } from '@/pages/blueprints/BlueprintBuilderPage'
import { ClientsPage } from '@/pages/clients/ClientsPage'
import { OnboardingPage } from '@/pages/clients/OnboardingPage'
import { AnalyticsPage } from '@/pages/analytics/AnalyticsPage'
import { SettingsPage } from '@/pages/settings/SettingsPage'
import { MissionControl } from '@/pages/stations/MissionControl'
import { FirelinePage } from '@/pages/FirelinePage'
import { MCPPage } from '@/pages/MCPPage'
import KeysPage from './pages/KeysPage'
import HITLPage from './pages/HITLPage'
import { CommandPalette } from '@/components/CommandPalette'

// Auth Guard
import { ProtectedRoute } from '@/components/auth/ProtectedRoute'
import { useAuthStore } from '@/stores/authStore'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 5 minutes
      retry: 1,
    },
  },
})

function App() {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated)
  const user = useAuthStore((state) => state.user)

  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        {/* Command Palette - Global */}
        {isAuthenticated && user && (
          <CommandPalette 
            role={user.role as any} 
            agencyId={user.agencyId} 
          />
        )}
        
        <Routes>
          {/* Auth Routes */}
          <Route element={<AuthLayout />}>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/oauth/callback" element={<LoginPage />} />
          </Route>

          {/* Protected Dashboard Routes */}
          <Route element={<ProtectedRoute />}>
            <Route element={<DashboardLayout />}>
              <Route path="/dashboard" element={<Navigate to="/stations/owner" replace />} />
              
              {/* Campaigns */}
              <Route path="/campaigns" element={<CampaignsPage />} />
              <Route path="/campaigns/new" element={<CampaignBuilderPage />} />
              <Route path="/campaigns/:id/edit" element={<CampaignBuilderPage />} />
              
              {/* Blueprints */}
              <Route path="/blueprints" element={<BlueprintsPage />} />
              <Route path="/blueprints/new" element={<BlueprintBuilderPage />} />
              <Route path="/blueprints/:id/edit" element={<BlueprintBuilderPage />} />
              
              {/* Clients */}
              <Route path="/clients" element={<ClientsPage />} />
              <Route path="/clients/onboard" element={<OnboardingPage />} />
              
              {/* Analytics */}
              <Route path="/analytics" element={<AnalyticsPage />} />
              
              {/* Settings */}
              <Route path="/settings" element={<SettingsPage />} />
              
              {/* Operations */}
              <Route path="/stations/owner" element={<MissionControl />} />
              <Route path="/mission-control" element={<MissionControl />} />
              
              {/* SuperAdmin - Fireline */}
              <Route path="/fireline" element={<FirelinePage />} />
              <Route path="/mcp" element={<MCPPage />} />
              <Route path="/keys" element={<KeysPage />} />
              <Route path="/hitl" element={<HITLPage />} />
            </Route>
          </Route>

          {/* Default Redirect */}
          <Route 
            path="/" 
            element={
              <Navigate to={isAuthenticated ? "/dashboard" : "/login"} replace />
            } 
          />
          
          {/* 404 Route */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        <Toaster />
      </BrowserRouter>
    </QueryClientProvider>
  )
}

export default App