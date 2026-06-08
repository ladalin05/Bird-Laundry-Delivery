<script setup lang="ts">
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { computed } from 'vue'
import { cn } from '@/utils'

const props = withDefaults(defineProps<{
    label?: string
    id?: string
    modelValue?: any
    form?: any
    name?: string
    type?: string
    placeholder?: string
    error?: string
    readonly?: boolean
    required?: boolean
    layout?: 'horizontal' | 'vertical'
    componentType?: 'input' | 'textarea' | 'select'
    inputClass?: string
}>(), {
    type: 'text',
    layout: 'vertical',
    componentType: 'input'
})

defineOptions({
    inheritAttrs: false
})

const emit = defineEmits<{
    (e: 'update:modelValue', value: any): void
}>()

// Support both direct form object binding and v-model
const value = computed({
    get: () => {
        if (props.form && props.name) {
            return props.form[props.name]
        }
        return props.modelValue
    },
    set: (val) => {
        if (props.form && props.name) {
            // eslint-disable-next-line vue/no-mutating-props
            props.form[props.name] = val
        }
        emit('update:modelValue', val)
    }
})

const fieldId = computed(() => props.id || props.name || `field-${Math.random().toString(36).substr(2, 9)}`)
</script>

<template>
    <div :class="cn(
        layout === 'horizontal' ? 'grid grid-cols-4 items-center gap-4' : 'flex flex-col gap-0.5',
        'w-full'
    )">
        <Label :for="fieldId" :class="cn(
            layout === 'horizontal' ? 'text-right pr-2' : '',
            'text-sm font-semibold text-slate-900'
        )">
            {{ label }}
            <span v-if="required" class="text-destructive ml-0.5">*</span>
        </Label>

        <div :class="cn(
            layout === 'horizontal' ? 'col-span-3' : 'w-full'
        )">
            <template v-if="readonly">
                <div
                    class="px-3 border rounded-xl bg-secondary/30 text-sm min-h-[42px] flex items-center text-slate-700">
                    {{ value || '-' }}
                </div>
            </template>
            <template v-else-if="componentType === 'input'">
                <Input :id="fieldId" :type="type" v-model="value" :placeholder="placeholder"
                    :class="cn('h-11 rounded-xl border-slate-200', inputClass)" v-bind="$attrs" />
            </template>
            <template v-else-if="componentType === 'textarea'">
                <Textarea :id="fieldId" v-model="value" :placeholder="placeholder"
                    :class="cn('h-11 rounded-xl border-slate-200', inputClass)" v-bind="$attrs" />
            </template>
            <slot v-else />

            <div class="min-h-[12px] mt-0.5">
                <span v-if="error" class="text-xs text-destructive leading-none block">{{ error }}</span>
            </div>
        </div>
    </div>
</template>
