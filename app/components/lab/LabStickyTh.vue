<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(defineProps<{
    rowspan?: number
    left?: string // e.g., '0' or '38px'
    width?: string // e.g., 'w-[40px]'
    minWidth?: string // e.g., 'min-w-[150px]'
}>(), {
    rowspan: 1,
    left: 'auto',
    width: '',
    minWidth: ''
})

const classes = computed(() => {
    return [
        'px-2 text-center font-bold border-r border-b bg-gray-100 sticky top-0 z-50',
        props.width,
        props.minWidth
    ]
})

const style = computed(() => {
    return {
        left: props.left
    }
})
</script>

<template>
    <th :rowspan="rowspan" :class="classes" :style="style">
        <slot></slot>
    </th>
</template>
