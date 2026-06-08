<script setup>
import { useI18n } from 'vue-i18n'

const { t } = useI18n()
defineProps({
  order: {
    type: Object,
    required: true,
  },
})

defineEmits(['next'])

const initials = (name) =>
  name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase();
</script>

<template>
  <div class="flex flex-col gap-4">
    <div class="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm">

      <!-- Header -->
      <div class="flex justify-between items-start mb-6">
        <div>
          <p class="text-[11px] text-slate-400 uppercase tracking-wider font-semibold mb-1">
            {{ t('pickup.collection_request') }}
          </p>
          <h2 class="text-xl font-bold text-slate-900">#{{ order.tracking_number }}</h2>
        </div>
        <span class="text-[11px] font-bold px-3 py-1 rounded-full uppercase tracking-wide bg-blue-50 text-blue-700">
          {{ t('pickup.pickup') }}
        </span>
      </div>

      <!-- Customer row -->
      <div class="flex items-center gap-3 bg-slate-50 p-3 rounded-xl mb-4">
        <div class="w-11 h-11 rounded-full bg-blue-100 text-blue-800 flex items-center justify-center font-bold text-sm flex-shrink-0">
          {{ initials(order.customer_name) }}
        </div>
        <div>
          <p class="font-bold text-[15px] text-slate-900">{{ order.customer_name }}</p>
          <p class="text-[13px] text-slate-500 mt-0.5">{{ order.phone }}</p>
        </div>
      </div>

      <!-- Info grid -->
      <div class="grid grid-cols-2 gap-2.5 mb-4">
        <div class="p-3 border border-slate-100 rounded-xl">
          <p class="text-[11px] text-slate-400 uppercase tracking-wider font-semibold mb-1">{{ t('pickup.scheduled') }}</p>
          <p class="font-semibold text-sm text-slate-900">{{ formatDate(order.start_time) + ' ' + formatTime(order.start_time) + '-' + formatTime(order.end_time) }}</p>
        </div>
        <div class="p-3 border border-slate-100 rounded-xl">
          <p class="text-[11px] text-slate-400 uppercase tracking-wider font-semibold mb-1">{{ t('pickup.service') }}</p>
          <p class="font-semibold text-sm text-indigo-600">{{ order.service_name }}</p>
        </div>
      </div>

      <!-- Address -->
      <div class="bg-slate-50 border border-dashed border-slate-200 rounded-xl p-3">
        <p class="text-[11px] text-slate-400 uppercase tracking-wider font-semibold mb-1">{{ t('pickup.pickup_address') }}</p>
        <p class="font-semibold text-sm text-slate-900 mb-1">{{ order.address_details }}</p>
        <p class="text-[13px] text-slate-500 italic">{{ t('my-orders.note') }}: {{ order.notes }}</p>
      </div>

    </div>

    <button
      class="w-full bg-blue-500 hover:bg-blue-600 active:scale-[0.98] text-white py-3.5 rounded-xl text-[15px] font-bold transition-all border-none cursor-pointer"
      @click="$emit('next')"
    >
      {{ t('pickup.confirm_arrival_and_continue') }} →
    </button>
  </div>
</template>