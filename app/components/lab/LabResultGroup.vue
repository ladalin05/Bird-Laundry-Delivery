<script setup lang="ts">
interface SubAnalysis {
    param: string
    result: string
    price: number
}

defineProps<{
    item?: SubAnalysis | null
    collapsed: boolean
}>()

const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-US').format(price)
}
</script>

<template>
    <template v-if="collapsed">
        <td class="p-2 border-r border-b text-center bg-gray-50">
            <span class="text-xs text-muted-foreground">-</span>
        </td>
    </template>
    <template v-else>
        <td class="p-2 border-r border-b text-center min-w-[100px]">
            {{ item?.param }}
        </td>
        <td class="p-2 border-r border-b text-center min-w-[80px]">
            {{ item?.result }}
        </td>
        <td class="p-2 border-r border-b text-right min-w-[80px]">
            {{ item ? formatPrice(item.price) : '' }}
        </td>
    </template>
</template>
