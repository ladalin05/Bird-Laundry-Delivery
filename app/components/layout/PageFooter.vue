<script setup lang="ts">
import { Button } from '@/components/ui/button'
import { Save } from 'lucide-vue-next'

interface Props {
  loading?: boolean
  disabled?: boolean
  saveText?: string
  cancelText?: string
  showCancel?: boolean
  formId?: string
}

withDefaults(defineProps<Props>(), {
  loading: false,
  disabled: false,
  showCancel: true
})

const emit = defineEmits<{
  (e: 'save'): void
  (e: 'cancel'): void
}>()
</script>

<template>
  <div class="flex justify-end gap-4 w-full bg-transparent items-center">
    <Button v-if="showCancel" variant="outline" class="w-24" type="button" @click="emit('cancel')">
      {{ cancelText || $t('common.cancel') }}
    </Button>

    <!-- If formId is provided, this becomes a submit button linked to the form -->
    <Button
class="w-24 text-white" :type="formId ? 'submit' : 'button'" :form="formId" :disabled="loading || disabled"
      @click="!formId && emit('save')">
      <Save class="mr-2 h-4 w-4" />
      {{ loading ? (saveText || $t('common.save')) + '...' : (saveText || $t('common.save')) }}
    </Button>
  </div>
</template>
