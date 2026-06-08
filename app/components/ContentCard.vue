<script setup lang="ts">
import type { HTMLAttributes } from "vue"
import { Card } from '@/components/ui/card'
import { cn } from '@/utils'

const props = defineProps<{
    class?: HTMLAttributes["class"]
}>()
</script>

<template>
    <Card :class="cn('overflow-hidden', props.class)">
        <slot />
    </Card>
</template>
