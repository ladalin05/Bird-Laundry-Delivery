<script setup lang="ts">
import { cn } from '@/lib/utils'

defineProps<{
  class?: string
}>()
</script>

<template>
  <div :class="cn('flex flex-col lg:flex-row gap-6', $props.class)">
    <slot />
  </div>
</template>
