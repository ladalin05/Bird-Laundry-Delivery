<script setup lang="ts">
import { cn } from '@/utils'
interface Props {
  message?: string
  size?: 'sm' | 'md' | 'lg'
  variant?: 'card' | 'inline' | 'fullscreen'
}

withDefaults(defineProps<Props>(), {
  message: 'Loading...',
  size: 'lg',
  variant: 'card'
})

const sizeClasses = {
  sm: 'h-6 w-6',
  md: 'h-8 w-8',
  lg: 'h-12 w-12'
}

const containerClasses = {
  card: 'flex flex-col items-center justify-center min-h-[400px]',
  inline: 'flex items-center justify-center py-8',
  fullscreen: 'flex flex-col items-center justify-center min-h-screen'
}
</script>

<template>
  <div :class="containerClasses[variant]">
    <div :class="[
      'animate-spin rounded-full border-b-2 border-primary',
      sizeClasses[size]
    ]" />
    <p v-if="message" :class="cn(
      'text-muted-foreground text-sm font-medium',
      variant === 'inline' ? 'ml-3' : 'mt-4'
    )">
      {{ message }}
    </p>
  </div>
</template>
