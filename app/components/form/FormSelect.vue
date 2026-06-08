<script setup lang="ts">
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import FormField from './FormField.vue'

interface Option {
    label: string
    value: string | number
}

defineProps<{
    modelValue?: string | number
    label?: string
    placeholder?: string
    options: Option[]
    disabled?: boolean
    required?: boolean
}>()

const emit = defineEmits<{
    (e: 'update:modelValue', value: string | number): void
}>()

const handleUpdate = (val: any) => {
    emit('update:modelValue', val)
}
</script>

<template>
    <FormField :label="label" component-type="select" :required="required">
        <Select :model-value="modelValue !== undefined ? String(modelValue) : undefined"
            @update:model-value="handleUpdate" :disabled="disabled">
            <SelectTrigger class="h-11 rounded-xl border-slate-200">
                <SelectValue :placeholder="placeholder" />
            </SelectTrigger>
            <SelectContent>
                <SelectItem v-for="option in options" :key="option.value" :value="String(option.value)">
                    {{ option.label }}
                </SelectItem>
            </SelectContent>
        </Select>
    </FormField>
</template>
