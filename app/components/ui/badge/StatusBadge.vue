<script setup lang="ts">
import { Badge } from '.'
import { CircleDashed } from 'lucide-vue-next'
import { cn } from '@/utils'

const props = defineProps<{
    status: 1 | 0 | 2 | number
    activeLabel?: string
    inactiveLabel?: string
    deletedLabel?: string
    class?: string
}>()

const { t } = useI18n()

const config = computed(() => {
    if (props.status === 1) {
        return {
            variant: 'success' as const,
            label: props.activeLabel || t('common.active'),
        }
    } else if (props.status === 0) {
        return {
            variant: 'error' as const, // Red as per screenshot for Inactive
            label: props.inactiveLabel || t('common.inactive'),
        }
    } else if (props.status === 2) {
        return {
            variant: 'error' as const,
            label: props.deletedLabel || t('common.deleted'),
        }
    }
    return {
        variant: 'secondary' as const,
        label: t('common.unknown'),
    }
})
</script>

<template>
    <Badge :variant="config.variant"
        :class="cn('rounded-full px-3 py-1 gap-1.5 text-sm font-semibold border-0', props.class)">
        <CircleDashed class="w-4 h-4 stroke-[2.5px]" />
        {{ config.label }}
    </Badge>
</template>
