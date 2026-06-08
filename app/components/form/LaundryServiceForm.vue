<script setup lang="ts">
import { computed } from 'vue'
import { useVModel } from '@vueuse/core'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Zap } from 'lucide-vue-next'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import FormField from '@/components/form/FormField.vue'

interface LaundryServiceFormData {
  id?: string
  name: string
  base_price_1kg: string
  is_express: number
  status: number
}

const props = defineProps<{
  modelValue: LaundryServiceFormData
  selectedLang?: string
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', value: LaundryServiceFormData): void
}>()

// ✅ Properly use useVModel to create a two-way bound reactive object
const form = useVModel(props, 'modelValue', emit, { deep: true })

const isExpress = computed(() => form.value.is_express === 1)
</script>

<template>
  <div class="space-y-4 p-1">

    <!-- Service Name -->
    <FormField
      label="Service Name"
      v-model="form.name"
      placeholder="e.g. Delicate Wash"
      :required="true"
    />

    <!-- Pricing -->
    <FormField
      label="Base Price (per kg)"
      type="number"
      min="0"
      step="0.01"
      v-model="form.base_price_1kg"
      placeholder="0.00"
    />

    <!-- Express & Status Row -->
    <div class="grid grid-cols-2 gap-4">

      <!-- Is Express -->
      <div class="space-y-1.5">
        <Label class="text-xs font-semibold text-slate-600 uppercase tracking-wider">
          Express Service
        </Label>
        <div class="flex items-center gap-3 h-10 px-3 rounded-xl border border-slate-200 bg-slate-50">
          <Switch
            :checked="isExpress"
            class="data-[state=checked]:bg-amber-500"
            @click="form.is_express = form.is_express === 1 ? 0 : 1"
          />
          <div class="flex items-center gap-1.5">
            <Zap
              class="w-3.5 h-3.5 transition-colors"
              :class="isExpress ? 'text-amber-500' : 'text-slate-300'"
            />
            <span
              class="text-xs font-semibold transition-colors"
              :class="isExpress ? 'text-amber-600' : 'text-slate-400'"
            >
              {{ isExpress ? 'Express' : 'Standard' }}
            </span>
          </div>
        </div>
      </div>

      <!-- Status -->
      <div class="space-y-1.5">
        <Label class="text-xs font-semibold text-slate-600 uppercase tracking-wider">
          Status
        </Label>
        <Select
          :model-value="String(form.status)"
          @update:model-value="form.status = Number($event)"
        >
          <SelectTrigger class="h-10 rounded-xl border-slate-200 bg-slate-50 focus:bg-white transition-colors">
            <SelectValue placeholder="Select status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="1">
              <div class="flex items-center gap-2">
                <span class="w-1.5 h-1.5 rounded-full bg-emerald-500 inline-block" />
                Active
              </div>
            </SelectItem>
            <SelectItem value="0">
              <div class="flex items-center gap-2">
                <span class="w-1.5 h-1.5 rounded-full bg-slate-300 inline-block" />
                Inactive
              </div>
            </SelectItem>
          </SelectContent>
        </Select>
      </div>

    </div>
  </div>
</template>