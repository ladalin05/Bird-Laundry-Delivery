<script setup lang="ts">
import { computed, type HTMLAttributes } from 'vue'
import { ToastRoot, type ToastRootEmits, type ToastRootProps, useForwardExpose, useForwardPropsEmits } from 'radix-vue'
import { type ToastVariantProps, toastVariants } from './index'
import { cn } from '@/utils'

const props = defineProps<ToastRootProps & { class?: HTMLAttributes['class'], variant?: ToastVariantProps['variant'] }>()
const emits = defineEmits<ToastRootEmits>()

const delegatedProps = computed(() => {
    const { class: _, variant, ...delegated } = props

    return delegated
})

const forwarded = useForwardPropsEmits(delegatedProps, emits)
useForwardExpose()
</script>

<template>
    <ToastRoot v-bind="forwarded" :class="cn(toastVariants({ variant }), props.class)">
        <slot />
    </ToastRoot>
</template>
