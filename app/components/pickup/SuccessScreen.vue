<script setup>
import { useI18n } from 'vue-i18n'

const { t } = useI18n()
defineProps({
  order: {
    type: Object,
    required: true,
  },
  grandTotal: {
    type: Number,
    required: true,
  },
})

defineEmits(['reset'])

const fmt = (n) => Math.round(n).toLocaleString()
</script>

<template>
  <div class="flex flex-col items-center text-center py-8">

    <!-- Check icon -->
    <div class="w-16 h-16 rounded-full bg-blue-100 flex items-center justify-center mb-5">
      <svg width="32" height="32" viewBox="0 0 24 24" fill="none"
        stroke="#059669" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
        <polyline points="20 6 9 17 4 12" />
      </svg>
    </div>

    <h2 class="text-[22px] font-extrabold text-slate-900 mb-2">{{ t('pickup.pickup_confirmed') }}</h2>
    <p class="text-sm text-slate-500 mb-8 max-w-[320px]">
      {{ t('pickup.order_received') }} {{ order.tracking_number }} {{ t('pickup.is_now_in_progress') }}
    </p>

    <!-- Summary card -->
    <div class="w-full bg-white border border-slate-100 rounded-2xl px-5 mb-6 shadow-sm text-left">
      <div
        v-for="(row, i) in [
          { key: t('pickup.customer'), val: order.customer_name, valClass: 'text-slate-900' },
          { key: t('pickup.weight'),   val: `${order.weight} kg`, valClass: 'text-slate-900' },
          { key: t('pickup.service'),  val: order.service_name,   valClass: 'text-slate-900' },
          { key: t('pickup.total'),    val: `${fmt(grandTotal)} ៛`, valClass: 'text-blue-600 text-base' },
        ]"
        :key="i"
        class="flex justify-between items-center py-3 border-b border-slate-100 text-sm last:border-b-0"
      >
        <span class="text-slate-500">{{ row.key }}</span>
        <span class="font-semibold" :class="row.valClass">{{ row.val }}</span>
      </div>
    </div>

    <NuxtLink
      to="/my-orders"
      class="w-full bg-blue-500 hover:bg-blue-600 active:scale-[0.98] text-white py-3.5 rounded-xl text-[15px] font-bold transition-all border-none cursor-pointer"
    >
      ← {{ t('pickup.back_to_orders') }}
    </NuxtLink>

  </div>
</template>