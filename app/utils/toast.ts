import { toast } from '@/components/ui/toast/use-toast'

export const showErrorToast = (message: string, description?: string) => {
    if (import.meta.client) {
        toast({
            title: message,
            description,
            variant: 'destructive',
        })
    }
}

export const showSuccessToast = (message: string, description?: string) => {
    if (import.meta.client) {
        toast({
            title: message,
            description,
            variant: 'success',
        })
    }
}

export { toast }
