import { defineStore } from 'pinia'
import { navigateTo } from '#app'          // ✅ Must import navigateTo in Nuxt
import type { LoginCredentials } from '@/types'
import { api } from '@/utils/api'

interface Driver {
    id: string
    name: string
    email: string
    phone: string | null    // ✅ was optional (?) but assigned null — be explicit
    status: string | null
    vehicle_info: string | null
}

interface DriverAuthState {
    driver: Driver | null
    token: string | null
    isAuthenticated: boolean
    loading: boolean
    error: string | null
}

export const useAuthStore = defineStore('auth', {
    state: (): DriverAuthState => ({
        driver: null,
        token: null,
        isAuthenticated: false,
        loading: false,
        error: null,
    }),

    getters: {
        currentDriver: (state) => state.driver,
        isLoggedIn: (state) => state.isAuthenticated && !!state.token,
        driverStatus: (state) => state.driver?.status,
    },

    actions: {
        async login(credentials: LoginCredentials) {
            this.loading = true
            this.error = null

            try {
                const response = await api.post<{
                    status: string
                    token: string
                    data: { user: any }
                }>('/api/v1/auth/driver/login', credentials)

                const userData = response.data.user

                this.token = response.token
                this.isAuthenticated = true
                this.driver = {
                    id:     String(userData.id),
                    name:   userData.name,
                    email:  userData.email,
                    phone:  userData.phone ?? null,
                    status: userData.status ?? null,
                    vehicle_info: userData.vehicle_info ?? null,
                }

                if (import.meta.client) {
                    localStorage.setItem('driver_access_token', response.token)
                    // ✅ Store driver data so initAuth can restore it without an API call
                    localStorage.setItem('driver_data', JSON.stringify(this.driver))
                }

                return response
            } catch (error: any) {
                this.error = error.message || 'Login failed'
                throw error
            } finally {
                this.loading = false
            }
        },

        async logout() {
            try {
                await api.post('/api/v1/auth/logout', {})
            } catch (error) {
                console.error('Logout error:', error)
            } finally {
                this.driver = null
                this.token = null
                this.isAuthenticated = false

                if (import.meta.client) {
                    localStorage.removeItem('driver_access_token')
                    localStorage.removeItem('driver_data') // ✅ Clean up on logout
                }

                navigateTo('/login')
            }
        },

        async initAuth() {
            if (!import.meta.client) return

            const token = localStorage.getItem('driver_access_token')
            const driverData = localStorage.getItem('driver_data')

            if (!token || !driverData) return

            // ✅ Restore from localStorage — no API call needed
            this.token = token
            this.driver = JSON.parse(driverData)
            this.isAuthenticated = true
        },

        clearError() {
            this.error = null
        },
    }
})