import { defineStore } from 'pinia'
import { api } from '@/utils/api'

interface UploadResponse {
  message: string
  data: {
    id: string
    url: string
    filename: string
    mime_type: string
    size: number
  }
}

interface UploadResult {
  id: string
  url: string
}

export const useUploadStore = defineStore('upload', {
  state: () => ({
    isUploading: false as boolean,
    error: '' as string | null,
  }),

  actions: {
    async uploadImage(file: File): Promise<UploadResult> {
      if (!file) {
        this.error = 'No file provided'
        throw new Error('No file provided')
      }

      this.isUploading = true
      this.error = null

      try {
        const formData = new FormData()
        formData.append('file', file)

        const res = await api.post<UploadResponse>(
          '/api/v1/assets/upload',
          formData,
          {
            headers: {
              'Content-Type': 'multipart/form-data',
            },
          }
        )

        if (!res?.url) {
          throw new Error('Invalid response: missing URL')
        }

        return {
          id: res.id,
          url: res.url,
        }
      } catch (err: any) {
        const message = err?.response?.data?.message || err?.message || 'Upload error'
        this.error = message
        throw new Error(message)
      } finally {
        this.isUploading = false
      }
    },
  },
})