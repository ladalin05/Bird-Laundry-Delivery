<script setup lang="ts" generic="TData, TValue">
import type { ColumnDef, SortingState, ColumnFiltersState, Updater, VisibilityState } from '@tanstack/vue-table'
import {
  FlexRender,
  getCoreRowModel,
  useVueTable,
  getPaginationRowModel,
  getSortedRowModel,
  getFilteredRowModel,
} from '@tanstack/vue-table'
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
import {
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { ChevronLeft, ChevronRight, ChevronFirst, ChevronLast, SearchX } from 'lucide-vue-next'
import { Loading } from '@/components/ui/loading'

const { t } = useI18n()

const props = defineProps<{
  columns: ColumnDef<TData, TValue>[]
  data: TData[]
  globalFilter?: string
  rowCount?: number
  pageCount?: number
  manualPagination?: boolean
  manualSorting?: boolean
  manualFiltering?: boolean
  loading?: boolean
  pageIndex?: number
  pageSize?: number
  sorting?: SortingState
}>()

const emit = defineEmits<{
  (e: 'paginationChange', pagination: { pageIndex: number, pageSize: number }): void
  (e: 'sortingChange', sorting: SortingState): void
}>()

const pagination = ref({
  pageIndex: props.pageIndex ?? 0,
  pageSize: props.pageSize ?? 20,
})
const sorting = ref<SortingState>(props.sorting ?? [])
const columnFilters = ref<ColumnFiltersState>([])
const columnVisibility = ref<VisibilityState>({})

const table = useVueTable({
  get data() { return props.data },
  get columns() { return props.columns },
  get rowCount() { return props.rowCount },
  get pageCount() { return props.pageCount },
  manualPagination: props.manualPagination,
  manualSorting: props.manualSorting,
  defaultColumn: {
    enableSorting: false,
  },
  getCoreRowModel: getCoreRowModel(),
  getPaginationRowModel: getPaginationRowModel(),
  getSortedRowModel: getSortedRowModel(),
  getFilteredRowModel: !props.manualFiltering ? getFilteredRowModel() : undefined,
  onSortingChange: updaterOrValue => {
    const nextSorting = typeof updaterOrValue === 'function'
      ? updaterOrValue(sorting.value)
      : updaterOrValue
    sorting.value = nextSorting
    emit('sortingChange', nextSorting)
  },
  onColumnFiltersChange: updaterOrValue => valueUpdater(updaterOrValue, columnFilters),
  onColumnVisibilityChange: updaterOrValue => valueUpdater(updaterOrValue, columnVisibility),
  onPaginationChange: (updaterOrValue) => {
    const nextPagination = typeof updaterOrValue === 'function'
      ? updaterOrValue(pagination.value)
      : updaterOrValue

    // If pageSize changed, reset pageIndex to 0
    if (nextPagination.pageSize !== pagination.value.pageSize) {
      nextPagination.pageIndex = 0
    }

    pagination.value = nextPagination
    emit('paginationChange', nextPagination)
  },
  state: {
    get sorting() { return sorting.value },
    get columnFilters() { return columnFilters.value },
    get columnVisibility() { return columnVisibility.value },
    get globalFilter() { return props.globalFilter },
    get pagination() { return pagination.value },
  },
})

// Sync props to internal state
watch(() => props.pageIndex, (newVal) => {
  if (newVal !== undefined && newVal !== pagination.value.pageIndex) {
    pagination.value.pageIndex = newVal
  }
})

watch(() => props.pageSize, (newVal) => {
  if (newVal !== undefined && newVal !== pagination.value.pageSize) {
    pagination.value.pageSize = newVal
  }
})

watch(() => props.sorting, (newVal) => {
  if (newVal !== undefined && JSON.stringify(newVal) !== JSON.stringify(sorting.value)) {
    sorting.value = newVal
  }
})

watch(() => props.rowCount, () => {
  // Reset index if row count changes (optional, but good for data consistency)
}, { immediate: true })

const visiblePages = computed(() => {
  const totalPages = table.getPageCount()
  const currentPage = table.getState().pagination.pageIndex + 1
  const maxVisible = 5

  let start = Math.max(1, currentPage - Math.floor(maxVisible / 2))
  const end = Math.min(totalPages, start + maxVisible - 1)

  if (end - start + 1 < maxVisible) {
    start = Math.max(1, end - maxVisible + 1)
  }

  const pages = []
  for (let i = start; i <= end; i++) {
    pages.push(i)
  }
  return pages
})

function valueUpdater<T extends Updater<any>>(updaterOrValue: T, ref: any) {
  ref.value = typeof updaterOrValue === 'function'
    ? updaterOrValue(ref.value)
    : updaterOrValue
}
</script>

<template>
  <div class="space-y-4">
    <!-- Table Container (Card) -->
    <div class="rounded-xl border bg-card text-card-foreground shadow-sm overflow-hidden">
      <div class="relative w-full overflow-auto max-h-[calc(100vh-22rem)]">
        <!-- Loading Overlay (Refresh with Data) -->
        <div v-if="loading && table.getRowModel().rows?.length" class="absolute inset-0 z-30 bg-background/50 flex items-center justify-center">
          <Loading variant="inline" size="lg" />
        </div>
        <table class="w-full caption-bottom text-sm select-none">
          <TableHeader class="sticky top-0 z-20 bg-card shadow-sm">
            <TableRow v-for="headerGroup in table.getHeaderGroups()" :key="headerGroup.id"
              class="border-b hover:bg-transparent">
              <TableHead v-for="header in headerGroup.headers" :key="header.id" :class="[
                'h-12 font-semibold text-muted-foreground relative',
                header.id === 'id_auto' ? 'w-16' : '',
                header.id === 'status_badge' ? 'w-[120px] text-right' : '',
                header.id === 'actions' ? 'w-[120px] text-right' : ''
              ]">
                <div>
                  <FlexRender v-if="!header.isPlaceholder" :render="header.column.columnDef.header"
                    :props="header.getContext()" />
                </div>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <!-- Initial Loading State (No Data) -->
            <!-- Initial Loading State (Spinner Row) -->
            <template v-if="loading && !table.getRowModel().rows?.length">
              <TableRow>
                <TableCell :colspan="columns.length" class="h-64 text-center">
                  <Loading variant="inline" size="lg" />
                </TableCell>
              </TableRow>
            </template>

            <!-- Data Rows -->
            <template v-if="table.getRowModel().rows?.length">

              <TableRow v-for="row in table.getRowModel().rows" :key="row.id"
                :data-state="row.getIsSelected() ? 'selected' : undefined"
                class="border-b last:border-0 hover:bg-muted/90 transition-opacity duration-200"
                :class="{ 'opacity-50 pointer-events-none': loading }">
                <TableCell v-for="cell in row.getVisibleCells()" :key="cell.id" :class="[
                  'py-1',
                  cell.column.id === 'id_auto' ? 'w-16' : '',
                  cell.column.id === 'status_badge' ? 'w-[120px] text-right' : '',
                  cell.column.id === 'actions' ? 'w-[120px] text-right' : ''
                ]">
                  <FlexRender :render="cell.column.columnDef.cell" :props="cell.getContext()" />
                </TableCell>
              </TableRow>
            </template>

            <!-- No Data State - Only show if NOT loading and NO data -->
            <template v-else-if="!loading">
              <TableRow>
                <TableCell :colspan="columns.length" class="h-64 text-center">
                  <slot name="empty">
                    <div class="flex flex-col items-center justify-center space-y-3 py-12">
                      <div class="rounded-full bg-muted p-4">
                        <SearchX class="h-8 w-8 text-muted-foreground" />
                      </div>
                      <div class="space-y-1">
                        <p class="text-lg font-medium text-foreground">
                          {{ t('common.noResults') }}
                        </p>
                        <p class="text-sm text-muted-foreground">
                          {{ t('common.noResultsDescription') }}
                        </p>
                      </div>
                    </div>
                  </slot>
                </TableCell>
              </TableRow>
            </template>
          </TableBody>
        </table>
      </div>

      <!-- Pagination -->
      <div class="flex items-center justify-between px-4 py-2 border-t bg-card">
        <div class="flex items-center space-x-2">
          <p class="text-sm text-foreground">Item per page</p>
          <Select :model-value="`${table.getState().pagination.pageSize}`"
            @update:model-value="table.setPageSize(Number($event))">
            <SelectTrigger class="h-8 w-[70px] rounded-md border-input bg-background">
              <SelectValue :placeholder="`${table.getState().pagination.pageSize}`" />
            </SelectTrigger>
            <SelectContent side="bottom">
              <SelectItem v-for="size in [10, 20, 30, 40, 50]" :key="size" :value="`${size}`">
                {{ size }}
              </SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div class="flex items-center gap-1">
          <Button variant="ghost"
            class="h-8 w-8 p-0 text-muted-foreground hover:bg-transparent hover:text-foreground disabled:opacity-30"
            :disabled="!table.getCanPreviousPage()" @click="table.setPageIndex(0)">
            <ChevronFirst class="h-4 w-4" />
          </Button>
          <Button variant="ghost"
            class="h-8 w-8 p-0 text-muted-foreground hover:bg-transparent hover:text-foreground disabled:opacity-30"
            :disabled="!table.getCanPreviousPage()" @click="table.previousPage()">
            <ChevronLeft class="h-4 w-4" />
          </Button>

          <Button v-for="page in visiblePages" :key="page"
            :variant="table.getState().pagination.pageIndex + 1 === page ? 'secondary' : 'ghost'" class="h-8 w-8 p-0"
            :class="[
              table.getState().pagination.pageIndex + 1 === page
                ? 'bg-muted text-foreground font-medium rounded-md hover:bg-muted'
                : 'text-muted-foreground font-normal hover:bg-transparent hover:text-foreground'
            ]" @click="table.setPageIndex(page - 1)">
            {{ page }}
          </Button>

          <Button variant="ghost"
            class="h-8 w-8 p-0 text-muted-foreground hover:bg-transparent hover:text-foreground disabled:opacity-30"
            :disabled="!table.getCanNextPage()" @click="table.nextPage()">
            <ChevronRight class="h-4 w-4" />
          </Button>
          <Button variant="ghost"
            class="h-8 w-8 p-0 text-muted-foreground hover:bg-transparent hover:text-foreground disabled:opacity-30"
            :disabled="!table.getCanNextPage()" @click="table.setPageIndex(table.getPageCount() - 1)">
            <ChevronLast class="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  </div>
</template>
