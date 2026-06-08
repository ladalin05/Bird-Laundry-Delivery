import { toast, useToast as useToastLogic } from '@/components/ui/toast/use-toast'

/**
 * Toast Notification Composable
 */
export const useToast = () => {
    const { dismiss: dismissToast } = useToastLogic()

    return {
        /**
         * Success toast
         */
        success: (message: string, description?: string) => {
            toast({
                title: message,
                description,
                variant: 'success',
            })
        },

        /**
         * Error toast (destructive)
         */
        error: (message: string, description?: string) => {
            toast({
                title: message,
                description,
                variant: 'destructive',
            })
        },

        /**
         * Info toast
         */
        info: (message: string, description?: string) => {
            toast({
                title: message,
                description,
                variant: 'info',
            })
        },

        /**
         * Warning toast
         */
        warning: (message: string, description?: string) => {
            toast({
                title: message,
                description,
                variant: 'warning',
            })
        },

        /**
         * Dismiss all toasts
         */
        dismiss: (toastId?: string) => {
            dismissToast(toastId)
        }
    }
}
