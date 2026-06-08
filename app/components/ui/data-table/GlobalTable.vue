<script setup lang="ts" generic="TData, TValue">
import { computed, h, ref, watch } from 'vue'
import type { ColumnDef } from '@tanstack/vue-table'
import DataTable from './DataTable.vue'
import TableActions, { type ActionItem } from './TableActions.vue'
import { Eye, Trash, CheckCircle, XCircle, Pencil, Hash, Search } from 'lucide-vue-next'
import { Input } from '@/components/ui/input'
import StatusBadge from '@/components/ui/badge/StatusBadge.vue'

const { t } = useI18n()

const props = defineProps<{
  title?: string
  columns: ColumnDef<TData, TValue>[]
  data: TData[]
  actions?: ActionItem[]
  enableSearch?: boolean
  searchPlaceholder?: string
  enableDateRange?: boolean
  showAdd?: boolean
  showDelete?: boolean
  onView?: (row: any) => void
  onDelete?: (row: any) => void
  onEdit?: (row: any) => void
  onActivate?: (row: any) => void
  onDeactivate?: (row: any) => void
  rowCount?: number
  pageCount?: number
  manualPagination?: boolean
  manualSorting?: boolean
  manualFiltering?: boolean
  loading?: boolean
  pageIndex?: number
  pageSize?: number
  sorting?: any
  search?: string
}>()

const emit = defineEmits<{
  (e: 'add-click'): void
  (e: 'update:dateRange', range: [string, string]): void
  (e: 'apply'): void
  (e: 'reset'): void
  (e: 'paginationChange', pagination: { pageIndex: number, pageSize: number }): void
  (e: 'sortingChange', sorting: any): void
  (e: 'page-change', page: number): void
  (e: 'limit-change', limit: number): void
  (e: 'search', value: string): void
}>()

// State
const globalFilter = ref(props.search || '')
const startDate = ref('')
const endDate = ref('')

watch(() => props.search, (newVal) => {
  if (newVal !== undefined && newVal !== globalFilter.value) {
    globalFilter.value = newVal
  }
})

let searchTimeout: any = null
watch(globalFilter, (newVal) => {
  if (searchTimeout) clearTimeout(searchTimeout)
  searchTimeout = setTimeout(() => {
    emit('search', newVal)
  }, 500)
})

// Computed Columns
const computedColumns = computed(() => {
  const cols = [...props.columns]

  // Auto-prepend ID Column if not exists
  if (!cols.find(c => c.id === 'id_auto')) {
    cols.unshift({
      id: 'id_auto',
      header: () => h('div', { class: 'flex justify-center w-12' }, h(Hash, { class: 'w-5 h-5' })),
      cell: ({ row, table }: { row: any, table: any }) => {
        const pageIndex = table.getState().pagination.pageIndex
        const pageSize = table.getState().pagination.pageSize
        const rows = table.getRowModel().rows
        const viewIndex = rows.findIndex((r: any) => r.id === row.id)
        return h('div', { class: 'text-center font-normal text-muted-foreground w-12' }, (pageIndex * pageSize) + viewIndex + 1)
      },
      enableHiding: false,
    } as any)
  }

  // Auto-append Status Column if not exists
  if (!cols.find(c => c.id === 'status_badge' || (c as any).accessorKey === 'status')) {
    cols.push({
      id: 'status_badge',
      header: () => h('div', { class: 'text-start pr-4 font-semibold w-max-[80px] min-w-[50px]' }, t('common.status')),
      cell: ({ row }: { row: any }) => {
        const status = row.original.status
        return h('div', { class: 'flex justify-start pr-2 w-max-[80px] min-w-[50px]' }, h(StatusBadge, { status }))
      },
      enableSorting: true,
    } as any)
  }

  const actions: ActionItem[] = [...(props.actions || [])]

  if (props.onView) {
    actions.push({ label: t('common.view') || 'View Details', handler: props.onView, icon: Eye, variant: 'default' })
  }


  if (props.onEdit) {
    actions.push({ label: t('common.edit'), handler: props.onEdit, icon: Pencil, variant: 'default' })
  }


  if (actions.length > 0 || props.onDelete) {
    cols.push({
      id: 'actions',
      enableHiding: false,
      header: () => h('div', { class: 'text-right pr-4 font-semibold w-[120px]' }, t('common.actions')),
      cell: ({ row }: { row: any }) => {
        const rowActions: ActionItem[] = [...actions]
        const status = (row.original as any).status

        if (props.onActivate && (status === 0 || status === 2)) {
          rowActions.push({ label: t('common.active'), handler: props.onActivate, icon: CheckCircle, variant: 'info' })
        }

        if (props.onDeactivate && status === 1) {
          rowActions.push({ label: t('common.inactive'), handler: props.onDeactivate, icon: XCircle, variant: 'destructive' })
        }

        if (props.onDelete) {
          rowActions.push({ label: t('common.delete'), handler: props.onDelete, icon: Trash, variant: 'destructive' })
        }

        return h('div', { class: 'flex justify-end pr-2 w-[120px]' }, [
          h(TableActions, {
            row: row.original,
            actions: rowActions,
          }),
        ])
      },
    } as any)
  }

  return cols
})

// Handlers
// Handlers
const _onReset = () => {
  globalFilter.value = ''
  startDate.value = ''
  endDate.value = ''
  emit('update:dateRange', ['', ''])
  emit('reset')
}

const _onApply = () => {
  emit('update:dateRange', [startDate.value, endDate.value])
  emit('apply')
}

watch([startDate, endDate], ([_newStart, _newEnd]) => {
  // Optional: Auto-emit if desired, but user asked for "Apply" button logic similar to old project
  // keeping it manual via Apply button for now to match reference, 
  // but the binding is v-model so we can access it.
})

</script>

<template>
  <div class="space-y-4">
    <div class="flex flex-col sm:flex-row sm:items-center gap-4">
      <div v-if="enableSearch" class="relative max-w-md flex-1">
        <Search class="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input v-model="globalFilter" :placeholder="searchPlaceholder || (t('common.search') + '...')"
          class="pl-10 h-10 rounded-xl" />
      </div>
      <div class="flex items-center gap-4">
        <slot name="filters"></slot>
      </div>
    </div>

    <!-- Table -->
    <DataTable :data="data" :columns="computedColumns" :global-filter="globalFilter" :row-count="rowCount"
      :page-count="pageCount" :manual-pagination="manualPagination" :manual-sorting="manualSorting"
      :manual-filtering="manualFiltering" :loading="loading" :page-index="pageIndex" :page-size="pageSize"
      :sorting="sorting" @pagination-change="(p) => {
        $emit('paginationChange', p)
        $emit('page-change', p.pageIndex + 1)
        $emit('limit-change', p.pageSize)
      }" @sorting-change="$emit('sortingChange', $event)" />
  </div>
</template>
