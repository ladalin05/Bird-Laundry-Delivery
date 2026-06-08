import { useAlertStore } from '@/stores/alert'

interface ConfirmOptions {
    title: string
    description?: string
    confirmText?: string
    cancelText?: string
    variant?: 'default' | 'destructive'
}

/**
 * Global confirmation utility
 * Returns a Promise that resolves to true if confirmed, false if cancelled
 */
export const confirmAction = async (options: ConfirmOptions): Promise<boolean> => {
    const alertStore = useAlertStore()
    return await alertStore.confirm(options)
}
