<script setup>
import { useI18n } from 'vue-i18n'

const { t } = useI18n()
defineProps({
  order: {
    type: Object,
    required: true,
  },
  laundryTotal: {
    type: Number,
    required: true,
  },
  grandTotal: {
    type: Number,
    required: true,
  },
  isSubmitting: {
    type: Boolean,
    default: false,
  },
  submitError: {
    type: String,
    default: '',
  },
})

const emit = defineEmits(['prev', 'confirm'])

const fmt = (n) => Math.round(n).toLocaleString()
</script>

<template>
  <div class="flex flex-col gap-4">
    <div class="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm">
      <p class="text-[13px] font-bold text-slate-900 uppercase tracking-wider mb-4">
        {{ t('pickup.order_summary') }}
      </p>

      <!-- Rows -->
      <div
        v-for="(row, i) in [
          { key: t('pickup.customer'), val: order.customer_name, valClass: 'text-slate-900' },
          { key: t('pickup.phone'),    val: order.phone,          valClass: 'text-slate-900' },
          { key: t('pickup.service'),  val: order.service_name,   valClass: 'text-indigo-600' },
          { key: t('pickup.weight'),   val: `${order.weight} kg`, valClass: 'text-slate-900' },
          { key: t('pickup.laundry_fee'), val: `${fmt(laundryTotal)} ៛`, valClass: 'text-slate-900' },
          { key: t('pickup.delivery_fee'), val: '2,500 ៛',        valClass: 'text-slate-900' },
        ]"
        :key="i"
        class="flex justify-between items-center py-2.5 border-b border-slate-100 text-sm last:border-b-0"
      >
        <span class="text-slate-500">{{ row.key }}</span>
        <span class="font-semibold" :class="row.valClass">{{ row.val }}</span>
      </div>

      <!-- Total row -->
      <div class="flex justify-between items-center pt-3.5 mt-1 border-t-2 border-slate-100">
        <span class="font-bold text-slate-900 text-sm">{{ t('pickup.grand_total') }}</span>
        <span class="text-lg font-extrabold text-blue-600">{{ fmt(grandTotal) }} ៛</span>
      </div>
    </div>

    <!-- Error -->
    <div
      v-if="submitError"
      class="bg-red-50 border border-red-200 text-red-600 text-[13px] font-medium px-4 py-3 rounded-xl text-center"
    >
      {{ submitError }}
    </div>

    <!-- Actions -->
    <div class="flex gap-2.5">
      <button
        class="flex-[2] bg-white border border-slate-200 text-slate-500 py-3.5 rounded-xl text-[15px] font-bold cursor-pointer hover:bg-slate-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        type="button"
        :disabled="isSubmitting"
        @click="emit('prev')"
      >
        ← {{ t('pickup.back') }}
      </button>
      <button
        class="flex-[3] py-3.5 rounded-xl text-[15px] font-bold flex items-center justify-center gap-2 transition-all duration-200 bg-blue-500 text-white hover:bg-blue-600 active:scale-[0.98] shadow-[0_4px_12px_rgba(16,185,129,0.25)] disabled:bg-blue-200 disabled:cursor-not-allowed disabled:shadow-none disabled:scale-100"
        type="button"
        :disabled="isSubmitting"
        @click="emit('confirm')"
      >
        <svg
          v-if="isSubmitting"
          class="w-3.5 h-3.5 animate-spin"
          viewBox="0 0 24 24" fill="none"
          stroke="currentColor" stroke-width="2.5"
        >
          <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" stroke-linecap="round"/>
        </svg>
        {{ isSubmitting ? t('pickup.confirming...') : t('pickup.confirm_pickup') + ' →' }}
      </button>
    </div>
  </div>
</template>