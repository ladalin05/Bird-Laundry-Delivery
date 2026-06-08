<script setup lang="ts">
import { Check, ChevronsUpDown } from 'lucide-vue-next'
import { ref, computed } from 'vue'
import { cn } from '@/utils/cn'
import { Button } from '@/components/ui/button'
import {
    Command,
    CommandEmpty,
    CommandGroup,
    CommandInput,
    CommandItem,
    CommandList,
} from '@/components/ui/command'
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from '@/components/ui/popover'

interface Option {
    value: string | number | null
    label: string
}

const props = defineProps<{
    options: Option[]
    modelValue: string | number | null
    placeholder?: string
    searchPlaceholder?: string
    emptyText?: string
    class?: string
}>()

const emit = defineEmits<{
    (e: 'update:modelValue', value: string | number | null): void
}>()

const open = ref(false)

const selectedLabel = computed(() => {
    if (props.modelValue === null || props.modelValue === undefined) return null
    return props.options.find((option) => option.value === props.modelValue)?.label
})
</script>

<template>
    <Popover v-model:open="open">
        <PopoverTrigger as-child>
            <Button variant="outline" role="combobox" :aria-expanded="open"
                :class="cn('w-full min-w-0 justify-between rounded-xl h-10 font-normal hover:bg-gray-50/50 transition-all border-gray-200 shadow-sm', props.class)">
                <span class="truncate">{{ selectedLabel || placeholder || 'Select option...' }}</span>
                <ChevronsUpDown class="ml-2 h-4 w-4 shrink-0 opacity-50" />
            </Button>
        </PopoverTrigger>
        <PopoverContent class="w-[var(--radix-popover-trigger-width)] p-1 rounded-xl shadow-xl border-gray-200"
            align="start">
            <Command class="rounded-lg">
                <CommandInput :placeholder="searchPlaceholder || 'Search...'" class="h-9 border-none focus:ring-0" />
                <CommandList class="max-h-[300px]">
                    <CommandEmpty class="py-6 text-sm text-gray-400">{{ emptyText || 'No results found.' }}
                    </CommandEmpty>
                    <CommandGroup class="p-1">
                        <CommandItem v-for="option in options" :key="String(option.value ?? 'null')"
                            :value="String(option.label)"
                            class="rounded-lg px-2 py-2.5 mb-1 last:mb-0 cursor-pointer transition-colors hover:bg-blue-50/50 aria-selected:bg-blue-50/80"
                            @select="() => {
                                emit('update:modelValue', option.value)
                                open = false
                            }">
                            <Check :class="cn(
                                'mr-2 h-4 w-4 text-blue-600',
                                modelValue === option.value ? 'opacity-100' : 'opacity-0'
                            )" />
                            <span class="flex-1 truncate text-sm font-medium text-gray-700">{{ option.label }}</span>
                        </CommandItem>
                    </CommandGroup>
                </CommandList>
            </Command>
        </PopoverContent>
    </Popover>
</template>
