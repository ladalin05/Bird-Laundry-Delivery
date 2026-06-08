<script setup lang="ts">
import type { Component } from 'vue'
import { Plus } from 'lucide-vue-next'
import { Button } from '@/components/ui/button'
import PageHeaderSkeleton from './PageHeaderSkeleton.vue'

withDefaults(defineProps<{
  title?: string
  description?: string
  target?: string
  label?: string
  icon?: Component
  loading?: boolean
}>(), {
  icon: () => Plus,
  loading: false
})

const emit = defineEmits<{
  (e: 'add'): void
}>()
</script>

<template>
  <ClientOnly>
    <PageHeaderSkeleton v-if="loading" variant="list" />
    <div v-else class="flex items-center justify-between w-full">
      <div class="space-y-1">
        <p class="text-xl font-semibold tracking-tight text-primary">{{ title }}</p>
        <p v-if="description" class="text-sm text-muted-foreground">
          {{ description }}
        </p>
      </div>

      <div v-if="label">
        <Button class="text-white" @click="target ? $router.push(target) : emit('add')">
          <component :is="icon" v-if="icon" class="mr-2 h-4 w-4" />
          <slot name="add-button-label">{{ label }}</slot>
        </Button>
      </div>
    </div>
    <template #fallback>
      <PageHeaderSkeleton variant="list" />
    </template>
  </ClientOnly>
</template>
