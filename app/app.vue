<script setup lang="ts">
import { useI18n, useHead } from '#imports'
import { Toaster } from '@/components/ui/toast'
import GlobalAlert from '@/components/layout/GlobalAlert.vue'

const { t, locale } = useI18n()

useHead({
  title: () => t('title'),
  titleTemplate: (title) => title === t('title') ? title : `${title} - ${t('title')}`
})

if (import.meta.client) {
  watchEffect(() => {
    document.documentElement.lang = locale.value
  })
}
</script>

<template>
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>

  <!-- Global Toast Notifications -->
  <Toaster />

  <!-- Global Confirmation Dialogs -->
  <GlobalAlert />
</template>
