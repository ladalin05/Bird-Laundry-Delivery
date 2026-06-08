import { defineStore } from 'pinia'
import { api } from '@/utils/api'
import { id } from 'zod/v4/locales'

export interface Order {
  id: string
  status: string
  total: number
  created_at: string
  // add more fields based on your backend
}

interface OrderState {
  orders: Order[]
  orders_history: Order[]
  loading: boolean
  error: string | null
}

export const useOrderStore = defineStore('order', {
  state: (): OrderState => ({
    orders: [],
    orders_history: [],
    loading: false,
    error: null,
  }),

  getters: {
    allOrders: (state) => state.orders,
    orderCount: (state) => state.orders.length,
  },

  actions: {

    async getDriverDashboard(driverId: string) {
      this.loading = true
      this.error = null

      try {
        const response = await api.get<{ status: string; data: Order[] }>(`/api/v1/operation/driver-dashboard/${driverId}`)

        this.orders = response.data;

        return response.data
      } catch (error: any) {
        this.error = error.message || 'Failed to fetch driver dashboard'
        throw error
      } finally {
        this.loading = false
      }
    },

    async fetchOrders(driverId: string) {
      this.loading = true
      this.error = null

      try {
        // GET /orders
        const response = await api.get<{ status: string; data: Order[] }>(`/api/v1/operation/orders-by-driver?driver_id=${driverId}`)
        
        
        this.orders = response.orders;
        this.orders_history = response.orders_history;

        return response
      } catch (error: any) {
        this.error = error.message || 'Failed to fetch orders'
        throw error
      } finally {
        this.loading = false
      }
    },

    // ── Pin order to #1 ────────────────────────────────────────
    async pinOrderToTop({ driver_id, order_id, num }: { driver_id: string; order_id: string; num: number }) {
      this.loading = true
      this.error = null
      try {
        const response = await api.post<{ status: string; data: Order }>('/api/v1/operation/pin-order-to-top', { driver_id, order_id, num })
        return response.data
      } catch (error: any) {
        this.error = error?.message || 'Failed to pin order'
        throw error
      } finally {
        this.loading = false
      }
    },
  
    // ── Unpin order ────────────────────────────────────────────
    async unpinOrder({ driver_id, order_id }: { driver_id: string; order_id: string }) {
      this.loading = true
      this.error = null
      try {
        const response = await api.delete<{ status: string; data: Order }>('/api/v1/operation/unpin-order', { data: { driver_id, order_id } })
        return response.data
      } catch (error: any) {
        this.error = error?.message || 'Failed to unpin order'
        throw error
      } finally {
        this.loading = false
      }
    },

    async updateOrderCoords(data: { order_id: string; lat: number; lng: number }) {
      this.loading = true
      this.error   = null

      try {
          const response = await api.patch<{ status: string; data: Order }>(
              `/api/v1/operation/orders/${data.order_id}/coords`,
              { lat: data.lat, lng: data.lng },
          )
          return response.data
      } catch (error: any) {
          this.error = error?.message || 'Failed to update coordinates'
          throw error
      } finally {
          this.loading = false
      }
  },

    async getOrderById(id: string) {
      this.loading = true
      this.error = null

      try {
        const response = await api.get<{ status: string; data: Order }>(`/api/v1/operation/orders/${id}`)

        return response.data
      } catch (error: any) {
        this.error = error?.message || 'Failed to fetch order'
        throw error
      } finally {
        this.loading = false
      }
    },

    async pickupOrders(data: { order_id: string; weight: number; laundry_total: number; grand_total: number; payment_status: string; order_status: string; }) {
      this.loading = true
      this.error = null

      try {
        const response = await api.post<{ status: string; data: Order }>(`/api/v1/operation/pickup-orders`, data)

        // ✅ return only the actual order
        return response.data
      } catch (error: any) {
        this.error = error?.message || 'Failed to fetch order'
        throw error
      } finally {
        this.loading = false
      }
    },

    async confirmOrder(data: { order_id: string; driver_id: string; }) {
      this.loading = true
      this.error = null
      try {
        const response = await api.post<{ status: string; data: Order }>(
          `/api/v1/operation/confirm-order`,
          data,
        )
        return response.data
      } catch (error: any) {
        this.error = error?.message || 'Failed to confirm order'
        throw error
      } finally {
        this.loading = false
      }
    },

    // ── 3. DROP OFF — IN_PROGRESS → DROPPING_OFF ─────────────────────
    async dropoffOrder(orderId: string) {
      this.loading = true
      this.error = null
      try {
        const response = await api.post<{ status: string; data: Order }>(
          `/api/v1/operation/dropoff-order`,
          { order_id: orderId },
        )
        return response.data
      } catch (error: any) {
        this.error = error?.message || 'Failed to drop off order'
        throw error
      } finally {
        this.loading = false
      }
    },
    
    async deliveredOrder(orderId: string, assetId: string) {
      this.loading = true
      this.error = null
      try {
        const response = await api.post<{ status: string; data: Order }>(
          `/api/v1/operation/delivered-order`,
          { order_id: orderId, asset_id: assetId },
        )
        return response.data
      } catch (error: any) {
        this.error = error?.message || 'Failed to mark order as delivered'
        throw error
      } finally {
        this.loading = false
      }
    },

    async completeOrder(orderId: string) {
      this.loading = true
      this.error = null
      try {
        const response = await api.post<{ status: string; data: Order }>(`/api/v1/operation/complete-order`, { order_id: orderId })
        return response.data
      } catch (error: any) {
        this.error = error?.message || 'Failed to complete order'
        throw error
      } finally {
        this.loading = false
      }
    },


    clearError() {
      this.error = null
    },
  },
})