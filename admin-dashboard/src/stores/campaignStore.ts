import { create } from 'zustand'
import { devtools } from 'zustand/middleware'

export interface Campaign {
  id: string
  name: string
  type: 'email' | 'sms' | 'voicemail' | 'multichannel'
  status: 'draft' | 'active' | 'paused' | 'completed'
  blueprint: {
    id: string
    name: string
    version: string
  }
  metrics: {
    sent: number
    opened: number
    clicked: number
    responded: number
    converted: number
  }
  createdAt: Date
  updatedAt: Date
  scheduledAt?: Date
}

interface CampaignState {
  campaigns: Campaign[]
  selectedCampaign: Campaign | null
  isLoading: boolean
  error: string | null
  filters: {
    status?: Campaign['status']
    type?: Campaign['type']
    search?: string
  }

  // Actions
  fetchCampaigns: () => Promise<void>
  fetchCampaignById: (id: string) => Promise<void>
  createCampaign: (data: Partial<Campaign>) => Promise<Campaign>
  updateCampaign: (id: string, data: Partial<Campaign>) => Promise<void>
  deleteCampaign: (id: string) => Promise<void>
  selectCampaign: (campaign: Campaign | null) => void
  setFilters: (filters: CampaignState['filters']) => void
  clearError: () => void
}

export const useCampaignStore = create<CampaignState>()(
  devtools(
    (set, get) => ({
      campaigns: [],
      selectedCampaign: null,
      isLoading: false,
      error: null,
      filters: {},

      fetchCampaigns: async () => {
        set({ isLoading: true, error: null })
        try {
          // TODO: Implement actual API call with filters
          const { filters } = get()
          const queryParams = new URLSearchParams()
          
          if (filters.status) queryParams.append('status', filters.status)
          if (filters.type) queryParams.append('type', filters.type)
          if (filters.search) queryParams.append('search', filters.search)

          const response = await fetch(`/api/campaigns?${queryParams}`)
          
          if (!response.ok) {
            throw new Error('Failed to fetch campaigns')
          }

          const campaigns = await response.json()
          set({ campaigns, isLoading: false })
        } catch (error) {
          set({
            error: error instanceof Error ? error.message : 'Failed to fetch campaigns',
            isLoading: false,
          })
        }
      },

      fetchCampaignById: async (id: string) => {
        set({ isLoading: true, error: null })
        try {
          const response = await fetch(`/api/campaigns/${id}`)
          
          if (!response.ok) {
            throw new Error('Failed to fetch campaign')
          }

          const campaign = await response.json()
          set({ selectedCampaign: campaign, isLoading: false })
        } catch (error) {
          set({
            error: error instanceof Error ? error.message : 'Failed to fetch campaign',
            isLoading: false,
          })
        }
      },

      createCampaign: async (data: Partial<Campaign>) => {
        set({ isLoading: true, error: null })
        try {
          const response = await fetch('/api/campaigns', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data),
          })
          
          if (!response.ok) {
            throw new Error('Failed to create campaign')
          }

          const newCampaign = await response.json()
          set((state) => ({
            campaigns: [...state.campaigns, newCampaign],
            isLoading: false,
          }))
          
          return newCampaign
        } catch (error) {
          set({
            error: error instanceof Error ? error.message : 'Failed to create campaign',
            isLoading: false,
          })
          throw error
        }
      },

      updateCampaign: async (id: string, data: Partial<Campaign>) => {
        set({ isLoading: true, error: null })
        try {
          const response = await fetch(`/api/campaigns/${id}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data),
          })
          
          if (!response.ok) {
            throw new Error('Failed to update campaign')
          }

          const updatedCampaign = await response.json()
          set((state) => ({
            campaigns: state.campaigns.map((c) =>
              c.id === id ? updatedCampaign : c
            ),
            selectedCampaign:
              state.selectedCampaign?.id === id
                ? updatedCampaign
                : state.selectedCampaign,
            isLoading: false,
          }))
        } catch (error) {
          set({
            error: error instanceof Error ? error.message : 'Failed to update campaign',
            isLoading: false,
          })
          throw error
        }
      },

      deleteCampaign: async (id: string) => {
        set({ isLoading: true, error: null })
        try {
          const response = await fetch(`/api/campaigns/${id}`, {
            method: 'DELETE',
          })
          
          if (!response.ok) {
            throw new Error('Failed to delete campaign')
          }

          set((state) => ({
            campaigns: state.campaigns.filter((c) => c.id !== id),
            selectedCampaign:
              state.selectedCampaign?.id === id ? null : state.selectedCampaign,
            isLoading: false,
          }))
        } catch (error) {
          set({
            error: error instanceof Error ? error.message : 'Failed to delete campaign',
            isLoading: false,
          })
          throw error
        }
      },

      selectCampaign: (campaign: Campaign | null) =>
        set({ selectedCampaign: campaign }),

      setFilters: (filters: CampaignState['filters']) =>
        set({ filters }),

      clearError: () => set({ error: null }),
    }),
    {
      name: 'campaign-store',
    }
  )
)