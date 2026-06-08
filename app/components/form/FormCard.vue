<script setup lang="ts">
import type { HTMLAttributes } from 'vue'
import { cn } from '@/utils'

interface Props {
    title?: string
    class?: HTMLAttributes['class']
}

const props = defineProps<Props>()
</script>

<template>
    <div :class="cn('p-4 bg-white dark:bg-gray-800 rounded-lg shadow-sm border space-y-4', props.class)">
        <h3 v-if="title" class="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2">
            {{ title }}
        </h3>
        <slot />
    </div>
</template>
