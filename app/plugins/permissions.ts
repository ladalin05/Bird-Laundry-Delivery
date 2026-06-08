import { vCan } from '@/directives/vCan'

export default defineNuxtPlugin((nuxtApp) => {
    nuxtApp.vueApp.directive('can', vCan)
})
