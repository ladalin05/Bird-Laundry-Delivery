import { defineStore } from 'pinia'
import { api } from '@/utils/api'
import { id } from 'zod/v4/locales'

export interface Pricing {
  id: string
  status: string
  total: number
  created_at: string
  // add more fields based on your backend
}

interface PricingState {
  pricing: Pricing[]
  loading: boolean
  error: string | null
}

export const usePricingStore = defineStore('pricing', {
  state: (): PricingState => ({
    pricing: [],
    loading: false,
    error: null,
  }),

  getters: {
    allPricing: (state) => state.pricing,
    pricingCount: (state) => state.pricing.length,
  },

  actions: {

    async getPricing() {
      this.loading = true
      this.error = null

      try {
        const response = await api.get<{ status: string; data: Pricing }>(`/api/v1/pricing`)

        return response.data
      } catch (error: any) {
        this.error = error?.message || 'Failed to fetch pricing'
        throw error
      } finally {
        this.loading = false
      }
    },

    async getPricingService(service_id: string) {
      this.loading = true
      this.error = null

      try {
        const response = await api.get<{ status: string; data: Pricing }>(`/api/v1/pricing/service-price/${service_id}`)

        return response.data
      } catch (error: any) {
        this.error = error?.message || 'Failed to fetch pricing'
        throw error
      } finally {
        this.loading = false
      }
    },

    async updatePricing(data: { pricing_id: string; weight: number; laundry_total: number; grand_total: number; payment_status: string; pricing_status: string; })
    {
      this.loading = true
      this.error = null

      try {
        const response = await api.post<{ status: string; data: Pricing }>(`/api/v1/operation/update-pricing`, data)

        // ✅ return only the actual pricing
        return response.data
      } catch (error: any) {
        this.error = error?.message || 'Failed to fetch pricing'
        throw error
      } finally {
        this.loading = false
      }
    },
  }
})  
