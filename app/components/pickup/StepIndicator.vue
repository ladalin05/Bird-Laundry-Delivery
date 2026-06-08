<script setup>
import { useI18n } from 'vue-i18n'

const { t } = useI18n()
defineProps({
  currentStep: {
    type: Number,
    required: true,
  },
})

const steps = [
  { number: 1, label: t('pickup.customer') },
  { number: 2, label: t('pickup.weigh_and_items') },
  { number: 3, label: t('pickup.confirm') },
]
</script>

<template>
  <div class="flex items-center mb-8">
    <template v-for="(step, index) in steps" :key="step.number">
      <div class="flex items-center gap-2 whitespace-nowrap">
        <div
          class="w-[30px] h-[30px] rounded-full flex items-center justify-center text-[13px] font-medium flex-shrink-0 transition-all duration-300"
          :class="
            currentStep > step.number
              ? 'bg-blue-500 text-white'
              : currentStep === step.number
                ? 'bg-blue-500 text-white'
                : 'bg-slate-100 text-slate-400 border border-slate-200'
          "
        >
          <svg
            v-if="currentStep > step.number"
            width="14" height="14" viewBox="0 0 24 24" fill="none"
            stroke="currentColor" stroke-width="3"
            stroke-linecap="round" stroke-linejoin="round"
          >
            <polyline points="20 6 9 17 4 12" />
          </svg>
          <span v-else>{{ step.number }}</span>
        </div>
        <span
          class="text-[13px] font-medium"
          :class="currentStep === step.number ? 'text-blue-600' : 'text-slate-400'"
        >
          {{ step.label }}
        </span>
      </div>
      <div v-if="index < steps.length - 1" class="flex-1 h-px bg-slate-200 mx-3" />
    </template>
  </div>
</template>