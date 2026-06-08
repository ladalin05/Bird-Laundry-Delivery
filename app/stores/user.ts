import { defineStore } from 'pinia'
import type { UserAccount, UserCreatePayload, UserUpdatePayload, Role } from '@/types'
import { api } from '@/utils/api'

interface UserState {
    users: UserAccount[]
    totalCount: number
    currentPage: number
    pageSize: number
    roles: Role[]
    loading: boolean
    error: string | null
}

export const useUserStore = defineStore('userManagement', {
    state: (): UserState => ({
        users: [],
        totalCount: 0,
        currentPage: 1,
        pageSize: 20,
        roles: [],
        loading: true,
        error: null,
    }),

    actions: {
        async fetchUsers(options: { page?: number, limit?: number, search?: string } = {}) {
            this.loading = true
            this.error = null
            try {
                const params = new URLSearchParams()
                if (options.page) params.append('page', options.page.toString())
                if (options.limit) params.append('limit', options.limit.toString())
                if (options.search) params.append('search', options.search)

                const url = `/api/v1/admins?${params.toString()}`
                const response = await api.get<{
                    status: string,
                    data: { admins: UserAccount[], total: number, pages: number },
                    message?: string
                }>(url)

                if (response.status === 'success') {
                    this.users = response.data.admins || []
                    this.totalCount = response.data.total
                    this.currentPage = options.page || 1
                    this.pageSize = options.limit || 20
                } else {
                    this.error = response.message || 'Failed to fetch users'
                    this.users = []
                    this.totalCount = 0
                }
            } catch (error: any) {
                this.error = error.message
            } finally {
                this.loading = false
            }
        },

        async fetchRoles() {
            try {
                const response = await api.get<{ status: string, data: Role[] }>('/api/v1/roles')
                if (response.status === 'success') {
                    this.roles = response.data || []
                }
            } catch (error: any) {
                console.error('Failed to fetch roles', error)
            }
        },

        async createUser(payload: UserCreatePayload) {
            this.loading = true
            try {
                await api.post('/api/v1/admins', payload)
                await this.fetchUsers({ page: this.currentPage, limit: this.pageSize })
            } finally {
                this.loading = false
            }
        },

        async updateUser(payload: UserUpdatePayload) {
            this.loading = true
            try {
                const { id, ...data } = payload
                await api.patch(`/api/v1/admins/${id}`, data)
                await this.fetchUsers({ page: this.currentPage, limit: this.pageSize })
            } finally {
                this.loading = false
            }
        },

        async deleteUser(id: string) {
            this.loading = true
            try {
                await api.delete(`/api/v1/admins/${id}`)
                await this.fetchUsers({ page: this.currentPage, limit: this.pageSize })
            } finally {
                this.loading = false
            }
        }
    }
})
