import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface User {
  id: string
  name: string
  email: string
  agencyName: string
  isActivated: boolean
  selfSellingNumber?: string
}

interface AITestData {
  tested: boolean
  prospectName?: string
  prospectWebsite?: string
  prospectBusiness?: string
}

interface Store {
  // User state
  user: User | null
  setUser: (user: User) => void
  clearUser: () => void
  
  // AI test state
  aiTestData: AITestData
  setAITestData: (data: Partial<AITestData>) => void
  
  // Session
  isAuthenticated: boolean
  setAuthenticated: (auth: boolean) => void
}

export const useStore = create<Store>()(
  persist(
    (set) => ({
      // Initial state
      user: null,
      aiTestData: {
        tested: false,
      },
      isAuthenticated: false,

      // Actions
      setUser: (user) => set({ user, isAuthenticated: true }),
      clearUser: () => set({ user: null, isAuthenticated: false }),
      
      setAITestData: (data) => set((state) => ({
        aiTestData: { ...state.aiTestData, ...data }
      })),
      
      setAuthenticated: (auth) => set({ isAuthenticated: auth }),
    }),
    {
      name: '3day-agency-storage',
    }
  )
)
