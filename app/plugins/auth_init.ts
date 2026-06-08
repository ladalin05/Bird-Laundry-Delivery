export default defineNuxtPlugin(async () => {
    const authStore = useAuthStore()

    // Initialize auth state from local storage
    // using await ensures this finishes before middleware runs
    await authStore.initAuth()
})
