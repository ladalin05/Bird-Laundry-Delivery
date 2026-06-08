<script setup lang="ts">
import { ChevronDown, ChevronRight } from 'lucide-vue-next'

withDefaults(defineProps<{
    label: string
    isCollapsed: boolean
    iconSize?: string
}>(), {
    iconSize: 'w-4 h-4'
})

defineEmits<{
    (e: 'toggle'): void
}>()
</script>

<template>
    <div class="flex items-start gap-2">
        <button @click.stop="$emit('toggle')" class="p-0.5 hover:bg-gray-100 rounded flex-shrink-0">
            <ChevronDown v-if="!isCollapsed" :class="iconSize" />
            <ChevronRight v-else :class="iconSize" />
        </button>
        <span>
            {{ label }}
        </span>
    </div>
</template>
