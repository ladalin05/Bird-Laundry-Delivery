import { defineStore } from 'pinia'

interface AlertOptions {
    title: string
    description?: string
    confirmText?: string
    cancelText?: string
    variant?: 'default' | 'destructive'
}

interface AlertState extends AlertOptions {
    isOpen: boolean
    resolve: ((value: boolean) => void) | null
}

export const useAlertStore = defineStore('alert', {
    state: (): AlertState => ({
        isOpen: false,
        title: '',
        description: '',
        confirmText: 'Confirm',
        cancelText: 'Cancel',
        variant: 'default',
        resolve: null,
    }),

    actions: {
        confirm(options: AlertOptions): Promise<boolean> {
            this.title = options.title
            this.description = options.description || ''
            this.confirmText = options.confirmText || 'Confirm'
            this.cancelText = options.cancelText || 'Cancel'
            this.variant = options.variant || 'default'
            this.isOpen = true

            return new Promise((resolve) => {
                this.resolve = resolve
            })
        },

        handleConfirm() {
            if (this.resolve) {
                this.resolve(true)
            }
            this.close()
        },

        handleCancel() {
            if (this.resolve) {
                this.resolve(false)
            }
            this.close()
        },

        close() {
            this.isOpen = false
            // Delay cleaning up to allow exit animation
            setTimeout(() => {
                this.title = ''
                this.description = ''
                this.resolve = null
            }, 300)
        },
    },
})
