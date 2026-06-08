<script setup lang="ts">
import { RefreshCcw, Trash2, UserPen } from 'lucide-vue-next'
import { Button } from '@/components/ui/button'


interface Props {
  showAuditLog?: boolean
  showDelete?: boolean
  showEdit?: boolean
  editLabel?: string
}

withDefaults(defineProps<Props>(), {
  showAuditLog: true,
  showDelete: true,
  showEdit: true,
})

const emit = defineEmits<{
  auditLog: []
  delete: []
  edit: []
}>()

// useI18n removed as t was unused and $t is used in template
</script>

<template>
  <div class="flex items-center gap-4">
    <!-- Audit Log -->
    <Button
v-if="showAuditLog" variant="ghost"
      class="text-primary hover:text-primary hover:bg-primary/15 font-medium px-2" @click="emit('auditLog')">
      <RefreshCcw class="mr-2 h-5 w-5" />
      {{ $t('common.auditLog') }}
    </Button>

    <!-- Divider (show if audit log is visible and delete or edit is visible) -->
    <div v-if="showAuditLog && (showDelete || showEdit)" class="h-12 w-px border-l mx-2" />

    <!-- Delete -->
    <Button
v-if="showDelete" variant="secondary" size="icon"
      class="bg-muted hover:bg-muted/80 text-muted-foreground h-10 w-10" @click="emit('delete')">
      <Trash2 class="h-5 w-5" />
    </Button>

    <!-- Edit -->
    <Button v-if="showEdit" class="text-white min-w-[100px]" @click="emit('edit')">
      <UserPen class="mr-2 h-4 w-4" />
      {{ editLabel || $t('common.edit') }}
    </Button>
  </div>
</template>
