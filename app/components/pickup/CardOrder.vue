<script setup lang="ts">
import { computed } from 'vue'
import { ArrowRight, CalendarDays, CheckCircle2, Scale, XCircle } from 'lucide-vue-next'

const props = defineProps<{ order: Record<string, any> }>()

const {
  id,
  tracking_number,
  status,
  address_details,
  customer_name,
  collection_time,
  weight_kg,
} = props.order

// ─── Derived state ────────────────────────────────────────────────────────────

const isPending    = computed(() => status === 'PENDING')
const isPickedup   = computed(() => status === 'PICKUP')
const isWashing    = computed(() => ['OPERATING', 'PACKAGING'].includes(status))
const isDelivering = computed(() => ['READY', 'DELIVERY_BACK'].includes(status))
const isDelivered  = computed(() => status === 'COMPLETED')
const isFailed     = computed(() => status === 'FAILED')

const isDone = computed(() => isDelivered.value || isFailed.value)

const orderId = computed(() =>
  tracking_number ?? `#${String(id).toUpperCase()}`
)

// ─── Style maps ───────────────────────────────────────────────────────────────

const accentBar = computed(() => {
  if (isDelivered.value)  return 'bg-gray-200'
  if (isFailed.value)     return 'bg-red-300'
  if (isPending.value)    return 'bg-yellow-400'
  if (isPickedup.value)   return 'bg-[#378ADD]'
  if (isWashing.value)    return 'bg-purple-400'
  if (isDelivering.value) return 'bg-indigo-400'
  return 'bg-gray-200'
})

const iconBg = computed(() => {
  if (isDelivered.value)  return 'bg-gray-100'
  if (isFailed.value)     return 'bg-red-50'
  if (isPending.value)    return 'bg-yellow-50'
  if (isPickedup.value)   return 'bg-blue-50'
  if (isWashing.value)    return 'bg-purple-50'
  if (isDelivering.value) return 'bg-indigo-50'
  return 'bg-gray-100'
})

const iconColor = computed(() => {
  if (isDelivered.value)  return '#9CA3AF'
  if (isFailed.value)     return '#F87171'
  if (isPending.value)    return '#CA8A04'
  if (isPickedup.value)   return '#378ADD'
  if (isWashing.value)    return '#9333EA'
  if (isDelivering.value) return '#6366F1'
  return '#9CA3AF'
})

const badge = computed(() => {
  if (isDelivered.value)  return { class: 'bg-green-50 text-green-600',   label: 'Delivered'  }
  if (isFailed.value)     return { class: 'bg-red-50 text-red-400',       label: 'Failed'     }
  if (isPending.value)    return { class: 'bg-yellow-50 text-yellow-600', label: 'Pending'    }
  if (isPickedup.value)   return { class: 'bg-blue-50 text-blue-600',     label: 'Picked up'  }
  if (isWashing.value)    return { class: 'bg-purple-50 text-purple-600', label: 'Washing'    }
  if (isDelivering.value) return { class: 'bg-indigo-50 text-indigo-600', label: 'Delivering' }
  return                         { class: 'bg-gray-100 text-gray-400',    label: status }
})
</script>

<template>
  <div
    class="relative flex items-center gap-3 bg-white border border-gray-100 rounded-2xl px-4 py-3.5 pl-5 transition-opacity"
    :class="isDone ? 'opacity-50' : ''"
  >
    <!-- Accent bar -->
    <div class="absolute left-0 top-3 bottom-3 w-[3px] rounded-r-sm" :class="accentBar" />

    <!-- Icon -->
    <div class="flex-shrink-0 w-9 h-9 rounded-full flex items-center justify-center" :class="iconBg">
      <CheckCircle2 v-if="isDelivered" :size="18" :stroke="iconColor" :stroke-width="1.8" />
      <XCircle      v-else-if="isFailed" :size="18" :stroke="iconColor" :stroke-width="1.8" />
      <CalendarDays v-else             :size="18" :stroke="iconColor" :stroke-width="1.8" />
    </div>

    <!-- Info -->
    <div class="flex-1 min-w-0">
      <p class="text-[10px] text-gray-400 mb-0.5">{{ orderId }}</p>
      <p class="text-sm font-medium text-gray-900 leading-tight">{{ customer_name }}</p>
      <p class="text-xs text-gray-400 truncate mt-0.5">{{ address_details }}</p>

      
    <!-- Actions -->
    <div class="flex gap-2">
      <template v-if="status === 'IN_PROGRESS'">
        <button class="text-sm font-medium px-4 py-2 rounded-lg border border-gray-200 bg-white text-gray-800 hover:bg-gray-50 transition-colors cursor-pointer">
          Mark picked up ↗
        </button>
        <button class="text-sm font-medium px-4 py-2 rounded-lg border border-gray-200 bg-white text-gray-800 hover:bg-gray-50 transition-colors cursor-pointer">
          View address ↗
        </button>
      </template>
      <template v-else-if="status === 'PENDING'">
        <button class="text-sm font-medium px-4 py-2 rounded-lg border border-gray-200 bg-white text-gray-800 hover:bg-gray-50 transition-colors cursor-pointer">
          Start trip ↗
        </button>
        <button class="text-sm font-medium px-4 py-2 rounded-lg border border-gray-200 bg-white text-gray-800 hover:bg-gray-50 transition-colors cursor-pointer">
          Navigate ↗
        </button>
      </template>
    </div>

      <!-- Delivered: show weight -->
      <div v-if="isDelivered && weight_kg"
        class="mt-2 inline-flex items-center gap-1 text-[11px] text-gray-400"
      >
        <Scale :size="11" />
        {{ weight_kg }} kg
      </div>

      <!-- Pending: driver can take the order -->
      <NuxtLink
        v-else-if="isPending"
        :to="`/pickup/${id}`"
        class="mt-3 inline-flex items-center gap-1 text-xs text-[#378ADD] hover:underline"
      >
        Take order
        <ArrowRight :size="11" stroke-width="2.5" />
      </NuxtLink>

      <!-- Picked up: being processed -->
      <p v-else-if="isPickedup" class="mt-2 text-[11px] text-blue-400">
        Package collected
      </p>

      <!-- Washing -->
      <p v-else-if="isWashing" class="mt-2 text-[11px] text-purple-400">
        Currently washing…
      </p>

      <!-- Delivering -->
      <p v-else-if="isDelivering" class="mt-2 text-[11px] text-indigo-400">
        On the way back…
      </p>

      <!-- Failed -->
      <p v-else-if="isFailed" class="mt-2 text-[11px] text-red-400">
        Order failed
      </p>
    </div>

    <!-- Badge + time -->
    <div class="flex flex-col items-end gap-1.5 flex-shrink-0">
      <span class="text-[11px] font-medium px-2.5 py-0.5 rounded-full" :class="badge.class">
        {{ badge.label }}
      </span>
      <span class="text-xs text-gray-400 font-medium">{{ collection_time }}</span>
    </div>

  </div>
</template>