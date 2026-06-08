import axios, { type AxiosInstance, type InternalAxiosRequestConfig, type AxiosResponse } from 'axios'
import { showErrorToast } from '@/utils/toast'
import type { ApiError } from '@/types/api'

/**
 * API Configuration
 */
const API_TIMEOUT = 30000
let API_BASE_URL = '' // Default to relative path (proxy)

/**
 * Set API Base URL (called from plugin)
 */
export const setApiBaseUrl = (url: string) => {
    API_BASE_URL = url
    // Update existing instances
    publicApi.defaults.baseURL = url
    privateApi.defaults.baseURL = url
}

/**
 * Create Axios Instance Factory
 */
const createAxiosInstance = (isPrivate: boolean = false): AxiosInstance => {
    const instance = axios.create({
        baseURL: API_BASE_URL,
        timeout: API_TIMEOUT,
        headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
        },
    })

    // Request Interceptor
    instance.interceptors.request.use(
        (config: InternalAxiosRequestConfig) => {
            // Add auth token for private API
            if (isPrivate && typeof window !== 'undefined') {
                const token = localStorage.getItem('access_token')
                if (token && config.headers) {
                    config.headers.Authorization = `Bearer ${token}`
                }
            }
            return config
        },
        (error) => Promise.reject(error)
    )

    // Response Interceptor
    instance.interceptors.response.use(
        (response: AxiosResponse) => {
            // Support legacy project pattern where 200 OK might contain a business failure
            const data = response.data
            if (data && (data.status === 'fail' || data.status === 'error')) {
                const apiError: ApiError = {
                    errorCode: data.errorCode || 'BUSINESS_FAIL',
                    message: data.message || 'Action failed',
                    statusCode: data.messageCode || response.status,
                    data: data.data,
                }

                if (import.meta.client && !(response.config as any).skipErrorToast) {
                    showErrorToast(`Action Failed (${apiError.statusCode})`, apiError.message)
                }
                return Promise.reject(apiError)
            }
            return response
        },
        (error) => {
            const apiError: ApiError = {
                errorCode: error.response?.data?.errorCode || 'UNKNOWN_ERROR',
                message: error.response?.data?.message || error.message || 'An unexpected error occurred',
                statusCode: error.response?.status || 500,
                data: error.response?.data?.data,
            }

            // Show toast notification for errors (only in browser)
            if (import.meta.client && !(error.config as any).skipErrorToast) {
                // Determine if we should show a toast (can be overridden by request config if needed)
                showErrorToast(`API Error (${apiError.statusCode})`, apiError.message)
            }

            // Handle 401 Unauthorized
            if (error.response?.status === 401 && isPrivate && import.meta.client) {
                localStorage.removeItem('access_token')
                localStorage.removeItem('refresh_token')
                // Use navigateTo or window.location - window.location.href is more "brute force" for logout
                window.location.href = '/login'
            }

            console.error(`API Error [${apiError.statusCode}] on ${error.config?.url}:`, error.response?.data)
            return Promise.reject(apiError)
        }
    )

    return instance
}

/**
 * Public API Instance (no auth required)
 */
export const publicApi = createAxiosInstance(false)

/**
 * Private API Instance (auth required)
 */
export const privateApi = createAxiosInstance(true)

/**
 * API Helper Object with convenient methods
 */
export const api = {
    // Private API methods (with auth)
    get: <T = unknown>(url: string, params?: object) =>
        privateApi.get<T>(url, { params }).then(res => res.data),

    post: <T = unknown>(url: string, data?: unknown, config?: object) =>
        privateApi.post<T>(url, data, config).then(res => res.data),

    put: <T = unknown>(url: string, data?: unknown, config?: object) =>
        privateApi.put<T>(url, data, config).then(res => res.data),

    patch: <T = unknown>(url: string, data?: unknown, config?: object) =>
        privateApi.patch<T>(url, data, config).then(res => res.data),

    delete: <T = unknown>(url: string, config?: object) =>
        privateApi.delete<T>(url, config).then(res => res.data),

    // Public API methods (no auth)
    public: {
        get: <T = unknown>(url: string, params?: object) =>
            publicApi.get<T>(url, { params }).then(res => res.data),

        post: <T = unknown>(url: string, data?: unknown) =>
            publicApi.post<T>(url, data).then(res => res.data),
    }
}

/**
 * Composable for using API in components (Nuxt auto-import)
 */
export const useApi = () => api

export default api
