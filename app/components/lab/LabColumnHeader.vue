<script setup lang="ts">
import { ChevronDown, ChevronRight } from 'lucide-vue-next'

defineProps<{
    label: string
    isCollapsed: boolean
    iconSize?: string // 'w-4 h-4' or 'w-3 h-3'
}>()

const emit = defineEmits<{
    (e: 'toggle'): void
}>()
</script>

<template>
    <div class="flex items-center justify-center gap-1 h-full">
        <button @click="emit('toggle')" class="p-0.5 hover:bg-gray-200 rounded">
            <ChevronDown v-if="!isCollapsed" :class="iconSize || 'w-4 h-4'" />
            <ChevronRight v-else :class="iconSize || 'w-4 h-4'" />
        </button>
        <span :class="{ 'writing-mode-vertical': isCollapsed }">
            {{ label }}
        </span>
    </div>
</template>

<style scoped>
.writing-mode-vertical {
    writing-mode: vertical-rl;
    text-orientation: mixed;
    transform: rotate(180deg);
}
</style>
