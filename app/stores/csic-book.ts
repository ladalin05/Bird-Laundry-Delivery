import { defineStore } from 'pinia'
import type { CsicBook, CsicBookCreatePayload, CsicBookUpdatePayload } from '@/types'
import { api } from '@/utils/api'

interface CsicBookState {
    csicBooks: CsicBook[]
    totalCount: number
    currentPage: number
    pageSize: number
    loading: boolean
    error: string | null
}

export const useCsicBookStore = defineStore('csic-book', {
    state: (): CsicBookState => ({
        csicBooks: [],
        totalCount: 0,
        currentPage: 1,
        pageSize: 20,
        loading: true,
        error: null,
    }),

    getters: {
        allCsicBooks: (state) => state.csicBooks,
    },

    actions: {
        async fetchCsicBooks(options: { page?: number, limit?: number, search?: string } = {}) {
            this.loading = true
            this.error = null
            try {
                const params = new URLSearchParams()
                if (options.page) params.append('page', options.page.toString())
                if (options.limit) params.append('limit', options.limit.toString())
                if (options.search) params.append('search', options.search)

                const url = `/api/v1/user/csic-book?${params.toString()}`
                const response = await api.get<{
                    status: string,
                    data: CsicBook[],
                    pagination?: { total: number, page: number, limit: number },
                    message?: string
                }>(url)

                if (response.status === 'success') {
                    this.csicBooks = response.data || []
                    if (response.pagination) {
                        this.totalCount = response.pagination.total
                        this.currentPage = response.pagination.page
                        this.pageSize = response.pagination.limit
                    } else {
                        this.totalCount = this.csicBooks.length
                    }
                } else {
                    this.error = response.message || 'Failed to fetch CSIC Books'
                    this.csicBooks = []
                    this.totalCount = 0
                }
            } catch (error: any) {
                this.error = error.message || 'Failed to fetch CSIC Books'
                throw error
            } finally {
                this.loading = false
            }
        },

        async createCsicBook(payload: CsicBookCreatePayload, config?: object) {
            this.error = null
            try {
                await api.post('/api/v1/user/csic-book', payload, config)
                await this.fetchCsicBooks({ page: this.currentPage, limit: this.pageSize })
            } catch (error: any) {
                this.error = error.message || 'Failed to create CSIC Book'
                throw error
            }
        },

        async updateCsicBook(payload: CsicBookUpdatePayload, config?: object) {
            this.error = null
            try {
                await api.put('/api/v1/user/csic-book', payload, config)
                await this.fetchCsicBooks({ page: this.currentPage, limit: this.pageSize })
            } catch (error: any) {
                this.error = error.message || 'Failed to update CSIC Book'
                throw error
            }
        },

        async deleteCsicBook(hash: string, config?: object) {
            this.error = null
            try {
                await api.delete(`/api/v1/user/csic-book/${hash}`, config)
                await this.fetchCsicBooks({ page: this.currentPage, limit: this.pageSize })
            } catch (error: any) {
                this.error = error.message || 'Failed to delete CSIC Book'
                throw error
            }
        }
    }
})
