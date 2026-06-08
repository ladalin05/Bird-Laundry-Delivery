<script setup lang="ts">
withDefaults(defineProps<{
    visible: boolean
    collapsed: boolean
    price: number
    labelColSpan?: number
}>(), {
    labelColSpan: 2
})

const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-US').format(price)
}
</script>

<template>
    <template v-if="visible">
        <td v-if="collapsed" class="p-2 border-r border-b text-center font-bold text-xs text-primary">
            {{ formatPrice(price) }}
        </td>
        <template v-else>
            <td v-if="labelColSpan > 0" :colspan="labelColSpan" class="p-2 border-r border-b text-right font-bold pr-2">
                Total:
            </td>
            <td class="p-2 border-r border-b text-right font-bold text-primary min-w-[80px]">
                {{ formatPrice(price) }}
            </td>
        </template>
    </template>
</template>
