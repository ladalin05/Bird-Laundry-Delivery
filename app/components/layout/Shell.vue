<script setup lang="ts">
import { cn } from '@/lib/utils'

interface Props {
  variant?: 'default' | 'narrow' | 'full'
  noPadding?: boolean
  class?: string
}

const props = withDefaults(defineProps<Props>(), {
  variant: 'default',
  noPadding: false
})
</script>

<template>
  <div :class="cn('flex flex-col min-h-full', props.class)">
    
    <!-- Header 1 (Top Bar / Breadcrumbs / Alert) -->
    <div v-if="$slots['header-details']" class="sticky top-16 z-20 bg-page">
      <slot name="header-details" />
    </div>

    <!-- Header 2 (Page Title / Main Actions) -->
    <div 
      v-if="$slots['header-list']" 
      class="px-6 pt-4 bg-page"
    >
      <slot name="header-list" />
    </div>

    <!-- Header 3 (Status Bar / Toolbar) -->
    <div v-if="$slots['header-3']" class="px-6 pt-4 bg-page">
      <slot name="header-3" />
    </div>

    <!-- Main Content -->
    <div
      :class="cn('flex-1', {
        'px-6 py-6 bg-page': !noPadding,
        'bg-background': noPadding,
        'max-w-5xl mx-auto w-full': variant === 'narrow',
        'w-full': variant === 'default' || variant === 'full'
      })"
    >
      <slot />
    </div>

    <!-- Footer (Page Actions) -->
    <div v-if="$slots.footer" class="sticky bottom-0 z-10 h-[88px] flex items-center px-6 bg-background border-t mt-auto">
      <slot name="footer" />
    </div>
  </div>
</template>
