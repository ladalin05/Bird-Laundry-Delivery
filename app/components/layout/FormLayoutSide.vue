<script setup lang="ts">
import { cn } from '@/lib/utils'

defineProps<{
  class?: string
  card?: boolean
}>()
</script>

<template>
  <div :class="cn(
    'w-full lg:w-auto shrink-0',
    card && 'border border-slate-200 rounded-xl p-6 bg-white shadow-sm space-y-6',
    $props.class
  )">
    <slot />
  </div>
</template>
