import type { Directive } from 'vue'
import { useAuthStore } from '@/stores/auth'

/**
 * v-can directive for permission-based rendering
 * Usage: v-can="'unit.create'" or v-can="['unit.create', 'unit.update']"
 * 
 * Examples:
 * <button v-can="'unit.create'">Add Unit</button>
 * <div v-can="['unit.update', 'unit.delete']">Actions</div>
 */
export const vCan: Directive = {
    mounted(el, binding) {
        const authStore = useAuthStore()
        const permission = binding.value

        let hasPermission = false

        if (Array.isArray(permission)) {
            // If array, check if user has ANY of the permissions
            hasPermission = permission.some(p => authStore.can(p))
        } else if (typeof permission === 'string') {
            // If string, check single permission
            hasPermission = authStore.can(permission)
        }

        if (!hasPermission) {
            // Remove element if no permission
            el.style.display = 'none'
            el.setAttribute('aria-hidden', 'true')
        }
    },

    updated(el, binding) {
        const authStore = useAuthStore()
        const permission = binding.value

        let hasPermission = false

        if (Array.isArray(permission)) {
            hasPermission = permission.some(p => authStore.can(p))
        } else if (typeof permission === 'string') {
            hasPermission = authStore.can(permission)
        }

        if (hasPermission) {
            el.style.display = ''
            el.removeAttribute('aria-hidden')
        } else {
            el.style.display = 'none'
            el.setAttribute('aria-hidden', 'true')
        }
    }
}
