<script setup lang="ts">
import { computed } from 'vue'
import * as LucideIcons from 'lucide-vue-next'

const props = defineProps<{
  name: string
  size?: number | string
  color?: string
  strokeWidth?: number | string
  class?: string
}>()

const IconComponent = computed(() => {
  return (LucideIcons as any)[props.name] || LucideIcons.HelpCircle
})
</script>

<template>
  <component 
    :is="IconComponent" 
    :size="size" 
    :color="color" 
    :stroke-width="strokeWidth" 
    :class="props.class" 
  />
</template>
