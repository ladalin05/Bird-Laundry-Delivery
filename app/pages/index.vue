<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { useDashboardStore } from '@/stores/dashboard.ts'
import { useAuthStore } from '@/stores/auth.ts'
import { useI18n } from 'vue-i18n'

definePageMeta({ layout: 'default' })

const store     = useDashboardStore()
const authStore = useAuthStore()
const { t }     = useI18n()

const driverId = computed(() => authStore.driver?.id ?? '')
const orders   = computed(() => store.activeOrders ?? [])

onMounted(() => {
  if (driverId.value) {
    store.getDriverDashboard(driverId.value)
  }
})

// ─── Stat cards ───────────────────────────────────────────────────────────────

const statCards = computed(() => {
  const s = store.stats
  return [
    {
      label: t('dashboard.today_pickups'),
      value: s ? String(s.today_total_pickups) : '—',
      delta: s ? `${s.today_total_pickups - s.today_completed} ${t('dashboard.remaining')}` : '',
      color: 'text-gray-900',
    },
    {
      label: t('dashboard.completed'),
      value: s ? String(s.today_completed) : '—',
      delta: s ? `${s.today_completion_rate}% ${t('dashboard.done')}` : '',
      color: 'text-blue-600',
    },
    {
      label: t('dashboard.earnings'),
      value: s ? `$${Number(s.today_earnings).toFixed(2)}` : '—',
      delta: t('dashboard.today'),
      color: 'text-gray-900',
    },
  ]
})

// ─── Next pickup label ────────────────────────────────────────────────────────

const nextPickupLabel = computed(() => {
  const np = store.nextPickup
  if (!np) return null

  const date     = new Date(np.pickup_date)
  const today    = new Date()
  const tomorrow = new Date(today)
  tomorrow.setDate(today.getDate() + 1)

  const isToday    = date.toDateString() === today.toDateString()
  const isTomorrow = date.toDateString() === tomorrow.toDateString()
  const dateLabel  = isToday
    ? 'Today'
    : isTomorrow
      ? 'Tomorrow'
      : date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })

  return `${dateLabel}, ${np.pickup_time}`
})

// ─── Active order helpers ─────────────────────────────────────────────────────

type IconType = 'pickup' | 'dropoff' | 'pending'

function resolveType(orderStatus: string | null): IconType {
  if (orderStatus === 'picking-up')  return 'pickup'
  if (orderStatus === 'delivering')  return 'dropoff'
  return 'pending'
}

function resolveStatusLabel(orderStatus: string | null): string {
  switch (orderStatus) {
    case 'pending':       return 'PENDING'
    case 'confirmed':     return 'CONFIRMED'
    case 'processing':    return 'PROCESSING'
    case 'picking-up':    return 'PICKING UP'
    case 'picked-up':     return 'PICKED UP'
    case 'delivering':    return 'DELIVERING'
    case 'delivered':     return 'DELIVERED'
    case 'cancelled':     return 'CANCELLED'
    default:              return orderStatus?.toUpperCase() ?? 'UNKNOWN'
  }
}

const statusClass: Record<string, string> = {
  'PENDING':     'bg-amber-50   text-amber-600',
  'CONFIRMED':   'bg-sky-50     text-sky-600',
  'PROCESSING':  'bg-purple-50  text-purple-600',
  'PICKING UP':  'bg-blue-50    text-blue-600',
  'PICKED UP':   'bg-indigo-50  text-indigo-600',
  'DELIVERING':  'bg-orange-50  text-orange-600',
  'DELIVERED':   'bg-emerald-50 text-emerald-600',
  'CANCELLED':   'bg-red-50     text-red-500',
}

const todayLabel = new Date().toLocaleDateString('en-US', {
  weekday: 'long',
  month:   'long',
  day:     'numeric',
})
</script>

<template>
  <div class="p-5 max-w-2xl mx-auto lg:max-w-none">

    <!-- Page Header -->
    <div class="mb-5 flex items-center justify-between">
      <div>
        <h1 class="text-[18px] font-bold text-gray-900">{{ t('sidebar.dashboard') }}</h1>
        <p class="text-[12px] text-gray-400 mt-0.5">{{ todayLabel }} — {{ t('dashboard.phnom_penh') }}</p>
      </div>
      <button
        class="text-[11px] text-gray-400 border border-gray-200 rounded-lg px-3 py-1.5 hover:border-blue-300 hover:text-blue-500 transition-colors disabled:opacity-40"
        :disabled="store.loading"
        @click="store.getDriverDashboard(driverId)"
      >
        {{ t('dashboard.refresh') }}
      </button>
    </div>

    <!-- Error -->
    <div
      v-if="store.error"
      class="bg-red-50 border border-red-100 text-red-600 text-[12px] rounded-xl p-3 mb-4"
    >
      {{ store.error }}
    </div>

    <!-- Loading skeleton -->
    <template v-if="store.loading">
      <div class="grid grid-cols-2 lg:grid-cols-3 gap-2.5 mb-4">
        <div v-for="i in 3" :key="i" class="bg-gray-100 rounded-xl h-[76px] animate-pulse" />
      </div>
      <div class="bg-gray-100 rounded-xl h-[76px] mb-4 animate-pulse" />
      <div class="flex flex-col gap-2">
        <div v-for="i in 3" :key="i" class="bg-gray-100 rounded-xl h-[64px] animate-pulse" />
      </div>
    </template>

    <template v-else>

      <!-- Stats -->
      <div class="grid grid-cols-2 lg:grid-cols-3 gap-2.5 mb-4">
        <div
          v-for="stat in statCards"
          :key="stat.label"
          class="bg-white rounded-xl border border-gray-100 p-3"
        >
          <p class="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">{{ stat.label }}</p>
          <p class="text-[22px] font-bold leading-none" :class="stat.color">{{ stat.value }}</p>
          <p class="text-[10px] text-green-600 font-semibold mt-1">{{ stat.delta }}</p>
        </div>
      </div>

      <!-- Next Pickup Banner -->
      <div
        v-if="store.nextPickup"
        class="bg-gradient-to-r from-blue-600 to-cyan-500 rounded-xl p-4 mb-4 flex items-center justify-between"
      >
        <div>
          <p class="text-[10px] text-white/80 font-bold uppercase tracking-widest">{{ t('dashboard.nextPickup') }}</p>
          <p class="text-[16px] font-bold text-white mt-0.5">{{ nextPickupLabel }}</p>
          <p class="text-[11px] text-white/70 mt-0.5">
            {{ store.nextPickup.customer.fullname ?? 'Unknown' }}
            <span v-if="store.nextPickup.orders.length">
              — {{ store.nextPickup.orders.length }} bag{{ store.nextPickup.orders.length !== 1 ? 's' : '' }}
            </span>
          </p>
        </div>
        <NuxtLink
          to="/my-orders"
          class="bg-white/20 border border-white/30 text-white text-[11px] font-semibold px-3.5 py-1.5 rounded-lg"
        >
          {{ t('dashboard.navigate') }}
        </NuxtLink>
      </div>
      <div
        v-else
        class="bg-gray-50 border border-dashed border-gray-200 rounded-xl p-4 mb-4 text-center"
      >
        <p class="text-[12px] text-gray-400">{{ t('dashboard.no_pickup_scheduled') }}</p>
      </div>

      <!-- Active Orders -->
      <p class="text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-3">{{ t('dashboard.activeOrders') }}</p>

      <div v-if="orders.length === 0" class="text-center py-8 text-[12px] text-gray-400">
        {{ t('dashboard.no_active_orders') }}
      </div>

      <div v-else class="flex flex-col gap-2">
        <div
          v-for="order in orders"
          :key="order.id"
          class="bg-white rounded-xl border border-gray-100 p-3 flex items-center gap-3 hover:border-blue-200 transition-colors cursor-pointer"
        >
          <!-- Icon -->
          <div
            class="w-9 h-9 rounded-lg flex items-center justify-center shrink-0"
            :class="{
              'bg-blue-50':   resolveType(order.order_status) === 'pickup',
              'bg-orange-50': resolveType(order.order_status) === 'dropoff',
              'bg-amber-50':  resolveType(order.order_status) === 'pending',
            }"
          >
            <!-- Picking Up -->
            <svg v-if="resolveType(order.order_status) === 'pickup'" class="w-4 h-4 text-blue-500" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
              <path d="M5 12h14"/><path d="M12 5l7 7-7 7"/>
            </svg>
            <!-- Delivering -->
            <svg v-else-if="resolveType(order.order_status) === 'dropoff'" class="w-4 h-4 text-orange-500" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
              <path d="M19 12H5"/><path d="M12 19l-7-7 7-7"/>
            </svg>
            <!-- Pending / Other -->
            <svg v-else class="w-4 h-4 text-amber-500" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
              <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
            </svg>
          </div>

          <!-- Info -->
          <div class="flex-1 min-w-0">
            <p class="text-[11px] font-bold text-gray-900">
              #{{ order.tracking_number ?? order.id.slice(0, 8) }}
            </p>
            <p class="text-[11px] text-gray-500 mt-0.5 truncate">
              {{ order.customer?.fullname ?? 'Unknown' }}
              <span v-if="order.weight_kg"> — {{ order.weight_kg }} kg</span>
            </p>
          </div>

          <!-- Meta -->
          <div class="text-right shrink-0">
            <p class="text-[11px] text-gray-400 font-medium">
              {{ order.collection_request?.pickup_time ?? '—' }}
            </p>
            <span
              class="text-[9px] font-bold px-2 py-0.5 rounded-full mt-1 inline-block tracking-wide"
              :class="statusClass[resolveStatusLabel(order.order_status)] ?? 'bg-gray-100 text-gray-500'"
            >
              {{ resolveStatusLabel(order.order_status) }}
            </span>
          </div>

        </div>
      </div>

    </template>

  </div>
</template>