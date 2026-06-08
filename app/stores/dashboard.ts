import { defineStore } from 'pinia'
import { api } from '@/utils/api'

// ─── Types (mirror driver.service.ts response shape) ─────────────────────────

export interface DashboardDriver {
  id: string
  fullname: string | null
  phone: string | null
  email: string
  vehicle_info: string | null
  status: number | null
}

export interface DashboardStats {
  today_total_pickups: number
  today_completed: number
  today_completion_rate: number
  today_earnings: number | string
  active_orders_count: number
  next_pickup_date: string | null
  next_pickup_time: string | null
}

export interface NextPickup {
  collection_request_id: string
  pickup_date: string
  pickup_time: string
  delivery_date: string
  delivery_time: string
  status: string
  notes: string | null
  customer: {
    fullname: string | null
    phone: string | null
  }
  orders: {
    tracking_number: string | null
    order_status: string | null
  }[]
}

export interface TodayPickup {
  collection_request_id: string
  customer: {
    id: string | null
    fullname: string | null
    phone: string | null
  }
  pickup_time: string
  delivery_time: string
  status: string
  notes: string | null
  bag_count: number
  orders: {
    tracking_number: string | null
    order_status: string | null
    weight_kg: number | null
    total_amount: number | null
  }[]
}

export interface ActiveOrder {
  id: string
  tracking_number: string | null
  order_status: string | null
  weight_kg: string | null
  total_amount: string | null
  customer: {
    id: string | null
    fullname: string | null
    phone: string | null
  }
  collection_request: {
    id: string
    pickup_date: string
    pickup_time: string
    delivery_date: string
    delivery_time: string
    status: string
    notes: string | null
  } | null
  latest_trip: {
    id: string
    trip_type: string | null
    trip_status: string | null
    start_time: string | null
  } | null
}

export interface DashboardData {
  driver: DashboardDriver
  stats: DashboardStats
  next_pickup: NextPickup | null
  today_pickups: TodayPickup[]
  active_orders: ActiveOrder[]
}

interface DashboardState {
  dashboard: DashboardData | null
  loading: boolean
  error: string | null
}

// ─── Store ────────────────────────────────────────────────────────────────────

export const useDashboardStore = defineStore('dashboard', {
  state: (): DashboardState => ({
    dashboard: null,
    loading: false,
    error: null,
  }),

  getters: {
    driver:         (state): DashboardDriver | null => state.dashboard?.driver ?? null,
    stats:          (state): DashboardStats | null  => state.dashboard?.stats ?? null,
    nextPickup:     (state): NextPickup | null       => state.dashboard?.next_pickup ?? null,
    todayPickups:   (state): TodayPickup[]           => state.dashboard?.today_pickups ?? [],
    activeOrders:   (state): ActiveOrder[]           => state.dashboard?.active_orders ?? [],
    todayEarnings:  (state): number => Number(state.dashboard?.stats?.today_earnings ?? 0),
    completionRate: (state): number => state.dashboard?.stats?.today_completion_rate ?? 0,
  },

  actions: {

    async getDriverDashboard(driverId: string) {
      this.loading = true
      this.error   = null

      try {
        const response = await api.get<{ success: boolean; data: DashboardData }>(
          `/api/v1/operation/driver-dashboard/${driverId}`
        )

        this.dashboard = response.data

        return response.data
      } catch (error: any) {
        this.error = error.message || 'Failed to fetch driver dashboard'
        throw error
      } finally {
        this.loading = false
      }
    },

    clearDashboard() {
      this.dashboard = null
      this.error     = null
    },
  },
})