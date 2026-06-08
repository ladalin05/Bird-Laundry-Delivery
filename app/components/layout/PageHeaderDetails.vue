<script setup lang="ts">
import { ChevronLeft } from 'lucide-vue-next'
import { Button } from '@/components/ui/button'
import PageHeaderSkeleton from './PageHeaderSkeleton.vue'

withDefaults(defineProps<{
  title?: string
  description?: string
  showBackButton?: boolean
  loading?: boolean
}>(), {
  showBackButton: true,
  loading: false
})
</script>

<template>
  <ClientOnly>
    <PageHeaderSkeleton v-if="loading" variant="details" />
    <div v-else class="flex h-14 items-center justify-between border-b bg-background px-3 w-full">
      <div class="flex items-center gap-3">
        <Button
          v-if="showBackButton"
          variant="ghost"
          class="hover:bg-transparent hover:text-foreground h-9 w-9 p-0"
          @click="$router.back()"
        >
          <ChevronLeft class="!h-4 !w-4" />
        </Button>
        <div>
          <h2 class="text-base font-semibold tracking-tight text-foreground">{{ title }}</h2>
          <p v-if="description" class="text-sm text-muted-foreground">{{ description }}</p>
        </div>
      </div>
      <div class="flex items-center">
        <slot name="actions" />
      </div>
    </div>
    <template #fallback>
      <PageHeaderSkeleton variant="details" />
    </template>
  </ClientOnly>
</template>
