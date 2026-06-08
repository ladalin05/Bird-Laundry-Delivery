<script setup lang="ts">
import { cn } from '@/lib/utils'

defineProps<{
  class?: string
}>()
</script>

<template>
  <div :class="cn('grid grid-cols-1 md:grid-cols-3 gap-6', $props.class)">
    <slot />
  </div>
</template>
