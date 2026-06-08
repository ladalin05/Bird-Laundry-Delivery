<script setup lang="ts">
import { ref, type HTMLAttributes } from 'vue'
import { cn } from '@/utils'
import { ChevronDown } from 'lucide-vue-next'

interface Props {
    title?: string
    class?: HTMLAttributes['class']
    headerClass?: HTMLAttributes['class']
    defaultOpen?: boolean
}

const props = withDefaults(defineProps<Props>(), {
    defaultOpen: false
})

const isOpen = ref(props.defaultOpen)

const toggle = () => {
    isOpen.value = !isOpen.value
}
</script>

<template>
    <div :class="cn('bg-white dark:bg-gray-800 rounded-xl shadow-sm border overflow-hidden', props.class)">
        <!-- Header -->
        <div @click="toggle" :class="cn(
            'px-5 py-3.5 flex items-center justify-between cursor-pointer transition-all duration-300 group rounded-t-xl',
            props.headerClass ? props.headerClass : 'bg-gradient-to-r from-blue-700 to-indigo-800 dark:from-blue-800 dark:to-indigo-900',
            !isOpen && 'rounded-b-xl'
        )">
            <h3 v-if="title" class="text-md text-white tracking-widest flex items-center gap-2">
                {{ title }}
            </h3>
            <div class="flex items-center gap-2">
                <slot name="header-actions" />
                <div class="p-1 rounded-full bg-white/10 group-hover:bg-white/20 transition-colors">
                    <ChevronDown :class="cn('h-4 w-4 text-white transition-transform duration-300', {
                        'rotate-180': isOpen
                    })" />
                </div>
            </div>
        </div>

        <!-- Content -->
        <div v-show="isOpen" class="p-4 pt-0 border-t border-gray-100 dark:border-gray-700 space-y-4">
            <slot />
        </div>
    </div>
</template>
