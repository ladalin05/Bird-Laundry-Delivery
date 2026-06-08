<script setup lang="ts">
import Skeleton from '@/components/ui/skeleton/Skeleton.vue'
import { Separator } from '@/components/ui/separator'

defineProps<{
  open: boolean
}>()
</script>

<template>
  <div class="flex-1 p-3 space-y-4">
    <div v-for="i in 4" :key="i" class="space-y-1">
      <!-- Title skeleton -->
      <div v-if="open" class="px-3 mb-2">
        <Skeleton class="h-2 w-16 bg-muted-foreground/20" />
      </div>
      <div v-else-if="i !== 1" class="px-2 py-2">
        <Separator class="bg-muted-foreground/10" />
      </div>

      <!-- Items skeleton -->
      <div class="space-y-1">
        <div v-for="j in (i === 1 ? 1 : 3)" :key="j" 
          class="flex items-center" 
          :class="open ? 'px-3 gap-3 h-10' : 'justify-center h-10 px-0'">
          <Skeleton class="flex-shrink-0 bg-muted-foreground/15" :class="open ? 'h-5 w-5 rounded-md' : 'h-6 w-6 rounded-md'" />
          <Skeleton v-if="open" class="h-4 w-24 rounded-md flex-1 bg-muted-foreground/10" />
        </div>
      </div>
    </div>
  </div>
</template>
