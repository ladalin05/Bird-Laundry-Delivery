export default defineNuxtRouteMiddleware((to) => {
    // Skip server-side check because we rely on localStorage (client-only)
    if (import.meta.server) return

    const authStore = useAuthStore()

    // Allow access to login page
    if (to.path === '/login') {
        if (authStore.isLoggedIn) {
            return navigateTo('/')
        }
        return
    }

    // Protect all other routes
    if (!authStore.isLoggedIn) {
        return navigateTo('/login')
    }

    // Check for route permissions
    const requiredPermission = to.meta.permission as string | undefined
    if (requiredPermission && !authStore.can(requiredPermission)) {
        // If user doesn't have permission, redirect to dashboard or a 403 page
        // For now, let's redirect to dashboard if they are already logged in
        return navigateTo('/')
    }
})
