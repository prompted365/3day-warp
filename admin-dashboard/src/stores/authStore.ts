import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface User {
  id: string
  email: string
  name: string
  role: 'superadmin' | 'agency_owner' | 'admin' | 'manager' | 'agent'
  agencyId?: string  // For agency owners
  agencyName?: string
  requestyApiKey?: string  // Minted key for agency owners
  tenantId: string
  permissions: string[]
}

interface AuthState {
  user: User | null
  accessToken: string | null
  refreshToken: string | null
  isAuthenticated: boolean
  isLoading: boolean
  error: string | null
  
  // Actions
  login: (email: string, password: string) => Promise<void>
  loginWithGHL: (code: string) => Promise<void>
  logout: () => void
  refreshAccessToken: () => Promise<void>
  setUser: (user: User) => void
  setTokens: (accessToken: string, refreshToken: string) => void
  clearError: () => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      accessToken: null,
      refreshToken: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,

      login: async (email: string, password: string) => {
        set({ isLoading: true, error: null })
        try {
          // DEV MODE: Auto-login bypass
          if (import.meta.env.DEV) {
            // Mock superadmin for testing
            const isSuperAdmin = email?.includes('admin@')
            const mockUser: User = {
              id: isSuperAdmin ? 'superadmin-1' : '1',
              email: email || 'dev@3dayagency.ai',
              name: isSuperAdmin ? 'Platform Admin' : 'John Smith',
              role: isSuperAdmin ? 'superadmin' : 'agency_owner',
              agencyId: isSuperAdmin ? undefined : 'smith-ai-solutions',
              agencyName: isSuperAdmin ? undefined : 'Smith AI Solutions',
              requestyApiKey: isSuperAdmin ? undefined : 'rq_test_abc123',
              tenantId: isSuperAdmin ? 'forge-platform' : 'smith-ai-solutions',
              permissions: ['*'],
            }
            set({
              user: mockUser,
              accessToken: 'dev-token',
              refreshToken: 'dev-refresh-token',
              isAuthenticated: true,
              isLoading: false,
            })
            return
          }

          // TODO: Implement actual API call
          const response = await fetch('/api/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password }),
          })

          if (!response.ok) {
            throw new Error('Login failed')
          }

          const data = await response.json()
          set({
            user: data.user,
            accessToken: data.accessToken,
            refreshToken: data.refreshToken,
            isAuthenticated: true,
            isLoading: false,
          })
        } catch (error) {
          set({
            error: error instanceof Error ? error.message : 'Login failed',
            isLoading: false,
          })
        }
      },

      loginWithGHL: async (code: string) => {
        set({ isLoading: true, error: null })
        try {
          // TODO: Implement GHL OAuth flow
          const response = await fetch('/api/auth/ghl/callback', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ code }),
          })

          if (!response.ok) {
            throw new Error('GHL authentication failed')
          }

          const data = await response.json()
          set({
            user: data.user,
            accessToken: data.accessToken,
            refreshToken: data.refreshToken,
            isAuthenticated: true,
            isLoading: false,
          })
        } catch (error) {
          set({
            error: error instanceof Error ? error.message : 'Authentication failed',
            isLoading: false,
          })
        }
      },

      logout: () => {
        set({
          user: null,
          accessToken: null,
          refreshToken: null,
          isAuthenticated: false,
          error: null,
        })
        // Clear any other persisted data
        localStorage.removeItem('auth-storage')
      },

      refreshAccessToken: async () => {
        const { refreshToken } = get()
        if (!refreshToken) {
          get().logout()
          return
        }

        try {
          const response = await fetch('/api/auth/refresh', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ refreshToken }),
          })

          if (!response.ok) {
            throw new Error('Token refresh failed')
          }

          const data = await response.json()
          set({
            accessToken: data.accessToken,
            refreshToken: data.refreshToken,
          })
        } catch (error) {
          get().logout()
        }
      },

      setUser: (user: User) => set({ user, isAuthenticated: true }),
      
      setTokens: (accessToken: string, refreshToken: string) => 
        set({ accessToken, refreshToken }),
      
      clearError: () => set({ error: null }),
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({
        user: state.user,
        accessToken: state.accessToken,
        refreshToken: state.refreshToken,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
)