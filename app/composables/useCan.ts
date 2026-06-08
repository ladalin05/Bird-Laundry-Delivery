import { useAuthStore } from '@/stores/auth'

/**
 * Composable for checking permissions
 * Usage: const { can } = useCan()
 * Then: v-if="can('unit.create')"
 */
export const useCan = () => {
    const authStore = useAuthStore()

    const can = (permission: string): boolean => {
        return authStore.can(permission)
    }

    const canAny = (permissions: string[]): boolean => {
        return permissions.some(permission => authStore.can(permission))
    }

    const canAll = (permissions: string[]): boolean => {
        return permissions.every(permission => authStore.can(permission))
    }

    return {
        can,
        canAny,
        canAll
    }
}
