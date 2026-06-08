<script setup lang="ts">
import { Select, SelectContent, SelectItem, SelectTrigger } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { CircleDashed } from 'lucide-vue-next'
import { useI18n } from 'vue-i18n'
import { computed } from 'vue'
import FormField from './FormField.vue'

const props = defineProps<{
    modelValue: number
    label?: string
}>()

const emit = defineEmits<{
    (e: 'update:modelValue', value: number): void
}>()

const { t } = useI18n()

const handleUpdate = (val: any) => {
    emit('update:modelValue', Number(val))
}

const selectedBadge = computed(() => {
    if (props.modelValue === 1) {
        return {
            variant: 'success' as const,
            label: t('common.active')
        }
    } else {
        return {
            variant: 'error' as const,
            label: t('common.inactive')
        }
    }
})
</script>

<template>
    <FormField :label="label" component-type="select">
        <Select :model-value="String(modelValue)" @update:model-value="handleUpdate">
            <SelectTrigger class="h-11 rounded-xl border-slate-200">
                <Badge :variant="selectedBadge.variant"
                    class="rounded-full px-2 py-0.5 text-xs font-semibold border-0 gap-1.5">
                    <CircleDashed class="w-3 h-3" />
                    {{ selectedBadge.label }}
                </Badge>
            </SelectTrigger>
            <SelectContent>
                <SelectItem value="1">
                    <div class="flex items-center gap-2">
                        <Badge variant="success"
                            class="rounded-full px-2 py-0.5 text-xs font-semibold border-0 gap-1.5 pointer-events-none">
                            <CircleDashed class="w-3 h-3" />
                            {{ t('common.active') }}
                        </Badge>
                    </div>
                </SelectItem>
                <SelectItem value="0">
                    <div class="flex items-center gap-2">
                        <Badge variant="error"
                            class="rounded-full px-2 py-0.5 text-xs font-semibold border-0 gap-1.5 pointer-events-none">
                            <CircleDashed class="w-3 h-3" />
                            {{ t('common.inactive') }}
                        </Badge>
                    </div>
                </SelectItem>
            </SelectContent>
        </Select>
    </FormField>
</template>
