import { api, publicApi, privateApi } from '@/utils/api'

export default defineNuxtPlugin(() => {
    // Base URL is now relative/proxied, no need to set it from public config
    // const config = useRuntimeConfig()
    // const apiBaseUrl = config.public.apiBaseUrl as string
    // if (apiBaseUrl) setApiBaseUrl(apiBaseUrl)

    return {
        provide: {
            api,
            publicApi,
            privateApi,
        }
    }
})
