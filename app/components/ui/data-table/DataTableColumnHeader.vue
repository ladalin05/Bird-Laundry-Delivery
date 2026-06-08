<script setup lang="ts">
import type { Column } from '@tanstack/vue-table'
import { ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-vue-next'
import { cn } from '@/utils'
import { Button } from '@/components/ui/button'

interface DataTableColumnHeaderProps<TData, TValue> {
  column: Column<TData, TValue>
  title: string
}

defineProps<DataTableColumnHeaderProps<any, any>>()
</script>

<template>
  <div v-if="column.getCanSort()" :class="cn('flex items-center space-x-2', $attrs.class ?? '')">
    <Button
        variant="ghost"
        size="sm"
        class="-ml-3 h-8 data-[state=open]:bg-accent hover:bg-transparent font-normal"
        @click="column.toggleSorting(column.getIsSorted() === 'asc')"
    >
        <span>{{ title }}</span>
        <ArrowDown v-if="column.getIsSorted() === 'desc'" class="ml-2 h-4 w-4" />
        <ArrowUp v-else-if="column.getIsSorted() === 'asc'" class="ml-2 h-4 w-4" />
        <ArrowUpDown v-else class="ml-2 h-4 w-4" />
    </Button>
  </div>

  <div v-else :class="cn('font-normal', $attrs.class ?? '')">
    {{ title }}
  </div>
</template>
