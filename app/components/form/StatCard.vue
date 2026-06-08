
<script setup lang="ts">
  defineProps<{ label: string; value: string | number; sub?: string; subGreen?: boolean }>()
</script>
<template>
  <div class="metric-card">
    <p class="text-[11px] text-gray-400 mb-1">{{ label }}</p>
    <p class="text-2xl font-medium text-gray-900">{{ value }}</p>
    <p v-if="sub" class="text-[11px] mt-0.5" :class="subGreen ? 'text-blue-600' : 'text-gray-400'">{{ sub }}</p>
  </div>
</template>

