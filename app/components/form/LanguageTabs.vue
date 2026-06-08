<script setup lang="ts">
import { Button } from '@/components/ui/button'

const props = defineProps<{
  modelValue: string
}>()

const emit = defineEmits<{
  'update:modelValue': [value: string]
}>()

const languages = [
  { code: 'en', label: 'English' },
  { code: 'km', label: 'Khmer' }
]

const setLanguage = (code: string) => {
  emit('update:modelValue', code)
}
</script>

<template>
  <div class="flex gap-2 mb-4 p-1 bg-muted/50 rounded-lg w-fit">
    <Button 
      v-for="lang in languages" 
      :key="lang.code"
      type="button"
      size="sm"
      :variant="modelValue === lang.code ? 'default' : 'ghost'"
      class="h-8 px-4"
      @click="setLanguage(lang.code)"
    >
      {{ lang.label }}
    </Button>
  </div>
</template>
