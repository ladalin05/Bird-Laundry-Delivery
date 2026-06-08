<script setup lang="ts">
import Skeleton from '@/components/ui/skeleton/Skeleton.vue'

interface Props {
  variant?: 'list' | 'details'
  showButton?: boolean
}

withDefaults(defineProps<Props>(), {
  variant: 'list',
  showButton: true
})
</script>

<template>
  <!-- List Variant (PageHeaderList) -->
  <div v-if="variant === 'list'" class="flex items-center justify-between h-[72px] w-full">
    <div class="space-y-3">
      <Skeleton class="h-8 w-64 bg-muted-foreground/20" /> <!-- Title placeholder -->
      <Skeleton class="h-4 w-[400px] max-w-[80vw] bg-muted-foreground/10" /> <!-- Description placeholder -->
    </div>
    <div v-if="showButton" class="flex items-center">
      <Skeleton class="h-10 w-44 bg-muted-foreground/20 rounded-md" /> <!-- Add Button placeholder -->
    </div>
  </div>

  <!-- Details Variant (PageHeaderDetails) -->
  <div v-else class="flex h-14 items-center justify-between border-b bg-background px-3 w-full">
    <div class="flex items-center gap-3">
      <Skeleton class="h-8 w-8 bg-muted-foreground/20" /> <!-- Back button -->
      <div class="space-y-1.5">
        <Skeleton class="h-4 w-40 bg-muted-foreground/20" />
        <Skeleton class="h-3 w-64 bg-muted-foreground/10" />
      </div>
    </div>
    <div class="flex items-center gap-2">
      <Skeleton class="h-8 w-24 bg-muted-foreground/10" />
      <Skeleton class="h-8 w-24 bg-muted-foreground/10" />
    </div>
  </div>
</template>
