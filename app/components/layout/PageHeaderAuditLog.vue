<script setup lang="ts">
import { Printer, Download } from 'lucide-vue-next'
import { Button } from '@/components/ui/button'
import LayoutPageHeaderDetails from '@/components/layout/PageHeaderDetails.vue'

defineProps<{
    title: string
    loading?: boolean
}>()
</script>

<template>
    <LayoutPageHeaderDetails :title="title" :loading="loading">
        <template #actions>
            <div class="flex items-center gap-2 mr-4">
                <Button variant="outline" size="icon">
                    <Printer class="h-4 w-4" />
                </Button>
                <Button variant="outline" size="icon">
                    <Download class="h-4 w-4" />
                </Button>
            </div>
        </template>
    </LayoutPageHeaderDetails>
</template>
