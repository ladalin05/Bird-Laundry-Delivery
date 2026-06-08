<script setup lang="ts">
import { ref, computed } from 'vue'
import { Check, Search, ChevronsUpDown } from 'lucide-vue-next'
import * as LucideIcons from 'lucide-vue-next'
import { cn } from '@/utils/cn'
import { COMMON_ICONS } from '@/utils/icon.constants'
import { Button } from '@/components/ui/button'
import LucideIcon from '@/components/ui/LucideIcon.vue'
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

const props = defineProps<{
  modelValue: string
  placeholder?: string
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void
}>()

const open = ref(false)
const searchQuery = ref('')

const commonIcons = COMMON_ICONS

// Filter icons based on search query
const filteredIcons = computed(() => {
  const query = searchQuery.value.toLowerCase()
  if (!query) return commonIcons
  
  // Also search through all Lucide icons if not in common list
  const allIconNames = Object.keys(LucideIcons).filter(name => 
    name.toLowerCase().includes(query) && 
    name !== 'createLucideIcon' && 
    typeof (LucideIcons as any)[name] !== 'undefined'
  )
  
  // Combine common icons first, then others, limited to 50 for performance
  const combined = Array.from(new Set([...commonIcons.filter(n => n.toLowerCase().includes(query)), ...allIconNames]))
  return combined.slice(0, 50)
})

// getIcon is no longer needed locally as we use LucideIcon component, 
// but we'll keep the logic if needed for component lookup
</script>

<template>
  <Popover v-model:open="open">
    <PopoverTrigger as-child>
      <Button
        variant="outline"
        role="combobox"
        :aria-expanded="open"
        class="w-full justify-between rounded-xl h-11 border-slate-200 hover:bg-slate-50 transition-all font-normal"
      >
        <div class="flex items-center gap-2 truncate">
          <LucideIcon 
            v-if="modelValue" 
            :name="modelValue" 
            class="w-4 h-4 text-primary" 
          />
          <span v-if="modelValue" class="truncate">{{ modelValue }}</span>
          <span v-else class="text-slate-400">{{ placeholder || 'Select an icon...' }}</span>
        </div>
        <ChevronsUpDown class="ml-2 h-4 w-4 shrink-0 opacity-50" />
      </Button>
    </PopoverTrigger>
    <PopoverContent class="w-[300px] p-0 rounded-xl shadow-xl border-slate-200" align="start">
      <Command class="rounded-xl overflow-hidden">
        <CommandInput 
          v-model="searchQuery"
          placeholder="Search icons (e.g. laundry, truck)..." 
          class="h-10 border-none focus:ring-0" 
        />
        <CommandList class="max-h-[300px] overflow-y-auto p-1">
          <CommandEmpty class="py-6 text-sm text-slate-400 flex flex-col items-center gap-2">
            <Search class="w-8 h-8 opacity-20" />
            No icons found.
          </CommandEmpty>
          <CommandGroup>
            <div class="grid grid-cols-4 gap-1 p-1">
              <CommandItem
                v-for="iconName in filteredIcons"
                :key="iconName"
                :value="iconName"
                class="flex flex-col items-center justify-center p-2 rounded-lg cursor-pointer transition-all hover:bg-primary/5 aria-selected:bg-primary/10 group h-16"
                @select="() => {
                  emit('update:modelValue', iconName)
                  open = false
                }"
              >
                <LucideIcon 
                  :name="iconName" 
                  class="w-6 h-6 mb-1 text-slate-500 group-aria-selected:text-primary transition-colors" 
                />
                <span class="text-[9px] text-slate-400 group-aria-selected:text-primary font-medium truncate w-full text-center">
                  {{ iconName }}
                </span>
                <Check
                  v-if="modelValue === iconName"
                  class="absolute top-1 right-1 h-3 w-3 text-primary"
                />
              </CommandItem>
            </div>
          </CommandGroup>
        </CommandList>
      </Command>
    </PopoverContent>
  </Popover>
</template>
