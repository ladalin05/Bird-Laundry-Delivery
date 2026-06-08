<script setup lang="ts">
import { MoreHorizontal } from 'lucide-vue-next'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuGroup,
} from '@/components/ui/dropdown-menu'
import { cn } from '@/utils'

export interface ActionItem {
  label: string
  handler: (row: any) => void
  icon?: any // Component
  variant?: 'default' | 'destructive' | 'info'
}

interface Props {
  row: any
  actions: ActionItem[]
}

defineProps<Props>()
</script>

<template>
  <DropdownMenu>
    <DropdownMenuTrigger as-child>
      <Button variant="ghost" class="flex h-8 w-8 p-0 data-[state=open]:bg-muted rounded-md">
        <MoreHorizontal class="h-4 w-4" />
        <span class="sr-only">Open menu</span>
      </Button>
    </DropdownMenuTrigger>
    <DropdownMenuContent align="end" class="min-w-[160px] p-1 shadow-md border-gray-100 dark:border-gray-800 rounded-lg">
      <DropdownMenuGroup>
        <template v-for="(action, index) in actions" :key="index">
          <!-- Separator before destructive action if it's not the first -->
          <DropdownMenuSeparator v-if="action.variant === 'destructive' && index > 0" class="my-1" />
          
          <DropdownMenuItem 
            @select="action.handler(row)"
            :class="cn(
              'flex items-center gap-3 px-2.5 py-2 cursor-pointer transition-colors duration-150 rounded-md',
              action.variant === 'destructive' 
                ? 'text-red-500 focus:bg-red-50/50 focus:text-red-600 dark:focus:bg-red-950/20' 
                : 'text-gray-700 dark:text-gray-300 focus:bg-gray-100 dark:focus:bg-gray-800'
            )"
          >
            <component :is="action.icon" v-if="action.icon" class="h-4 w-4 opacity-70" :class="action.variant === 'destructive' ? 'text-red-500' : 'text-gray-500 dark:text-gray-400'" />
            <span class="font-medium text-sm">{{ action.label }}</span>
          </DropdownMenuItem>
        </template>
      </DropdownMenuGroup>
    </DropdownMenuContent>
  </DropdownMenu>
</template>
