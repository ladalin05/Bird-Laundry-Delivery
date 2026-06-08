<script setup lang="ts">
import { computed, ref, onMounted } from 'vue'
import { useOrderStore } from '@/stores/orders'
import { useAuthStore } from '@/stores/auth'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()

const authStore  = useAuthStore()
const driverId   = computed(() => authStore.driver?.id)

const orderStore = useOrderStore()
const orders     = computed(() => orderStore.orders_history)
const loading    = computed(() => orderStore.loading)
const error      = computed(() => orderStore.error)

onMounted(async () => await orderStore.fetchOrders(String(driverId.value)))

const search = ref('')
const sortBy = ref<'newest' | 'oldest' | 'id'>('newest')

// Track which card is expanded
const expandedId = ref<string | null>(null)
function toggle(id: string) {
  expandedId.value = expandedId.value === id ? null : id
}


const todayCount = computed(() => {
  const today = new Date().toDateString()
  return (orders.value || []).filter(o => {
    if (!o.created_at) return false
    return new Date(o.created_at).toDateString() === today
  }).length
})

// ── Helpers ────────────────────────────────────────────────────
function formatDate(val: string | null) {
  if (!val) return '—'
  return new Date(val).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

function formatPickupDate(val: string | null) {
  if (!val) return '—'
  return new Date(val).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })
}

function formatCurrency(val: string | number | null, suffix = 'KHR') {
  if (!val && val !== 0) return '—'
  const num = typeof val === 'string' ? parseFloat(val) : val
  return `${num.toLocaleString()} ${suffix}`
}

function initials(name: string) {
  if (!name) return '?'
  return name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()
}

const avatarPalette = [
  'bg-rose-100 text-rose-500',
  'bg-blue-100 text-blue-600',
  'bg-violet-100 text-violet-600',
  'bg-amber-100 text-amber-600',
  'bg-teal-100 text-teal-600',
]
function avatarColor(num: number) {
  return avatarPalette[num % avatarPalette.length]
}

function paymentClass(status: string) {
  if (status === 'PAID')   return 'text-emerald-700 bg-emerald-50 border-emerald-200'
  if (status === 'UNPAID') return 'text-rose-600 bg-rose-50 border-rose-200'
  return 'text-slate-500 bg-slate-50 border-slate-200'
}
</script>

<template>
  <div class="min-h-screen bg-slate-50">

    <!-- ── Hero ─────────────────────────────────────────────── -->
    <div class="relative bg-[#185FA5] px-5 pt-8 pb-16 overflow-hidden">
      <div class="absolute -top-12 -right-12 w-52 h-52 rounded-full bg-white/5 pointer-events-none" />
      <div class="absolute bottom-0 left-0 right-0 h-10 bg-slate-50 rounded-t-[28px]" />

      <div class="relative z-10 max-w-lg mx-auto">
        <p class="text-[10px] font-semibold uppercase tracking-[0.15em] text-white/40 mb-1">
          {{ t('order-history.delivery_history') }}
        </p>
        <h1 class="text-2xl font-bold text-white tracking-tight mb-5">{{ t('order-history.completed_orders') }}</h1>

        <div class="flex gap-3">
          <div class="flex-1 bg-white/10 border border-white/15 rounded-2xl px-4 py-3">
            <p class="text-2xl font-bold text-white leading-none">{{ orders.length }}</p>
            <p class="text-[11px] text-white/50 mt-0.5">{{ t('order-history.total_delivered') }}</p>
          </div>
          <div class="flex-1 bg-white/10 border border-white/15 rounded-2xl px-4 py-3">
            <p class="text-2xl font-bold text-white leading-none">{{ todayCount }}</p>
            <p class="text-[11px] text-white/50 mt-0.5">{{ t('order-history.delivered_today') }}</p>
          </div>
        </div>
      </div>
    </div>

    <!-- ── Body ─────────────────────────────────────────────── -->
    <div class="px-4 pb-16 max-w-lg mx-auto">

      <!-- Toolbar -->
      <div class="flex gap-2 mb-5 mt-4 ">
        <div class="relative flex-1">
          <svg class="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none"
               fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
            <circle cx="11" cy="11" r="8"/><path stroke-linecap="round" d="M21 21l-4.35-4.35"/>
          </svg>
          <input
            v-model="search"
            type="text"
            placeholder="Search name, tracking, service…"
            class="w-full h-11 pl-10 pr-9 bg-white border border-slate-200 rounded-xl
                   text-sm text-slate-800 placeholder-slate-300 outline-none
                   focus:border-[#60B8D4] focus:ring-2 focus:ring-[#60B8D4]/20 transition-all"
          />
          <button
            v-if="search"
            class="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 flex items-center
                   justify-center rounded-full bg-slate-100 text-slate-400 hover:bg-slate-200 transition-colors"
            @click="search = ''"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" class="w-3 h-3">
              <path stroke-linecap="round" d="M18 6L6 18M6 6l12 12"/>
            </svg>
          </button>
        </div>

        <div class="relative">
          <svg class="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none z-10"
               fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
            <path stroke-linecap="round" d="M3 6h18M6 12h12M9 18h6"/>
          </svg>
          <select
            v-model="sortBy"
            class="h-11 pl-8 pr-3 bg-white border border-slate-200 rounded-xl
                   text-xs font-medium text-slate-600 outline-none cursor-pointer
                   appearance-none focus:border-[#60B8D4] transition-colors min-w-[116px]"
          >
            <option value="newest">{{ t('order-history.newest') }}</option>
            <option value="oldest">{{ t('order-history.oldest') }}</option>
            <option value="id">{{ t('order-history.order_no') }}</option>
          </select>
        </div>
      </div>

      <!-- Count row -->
      <div class="flex items-center gap-3 mb-3">
        <span class="text-[11px] font-semibold text-slate-400 uppercase tracking-widest shrink-0">
          {{ orders.length }} {{t('order-history.orders')}}
        </span>
        <div class="flex-1 h-px bg-slate-200" />
      </div>

      <!-- ── Loading ──────────────────────────────────────── -->
      <div v-if="loading" class="flex flex-col items-center py-20 gap-3">
        <div class="w-8 h-8 rounded-full border-2 border-slate-200 border-t-[#60B8D4] animate-spin" />
        <p class="text-sm text-slate-400">{{ t('order-history.loading') }}…</p>
      </div>

      <!-- ── Error ────────────────────────────────────────── -->
      <div v-else-if="error" class="bg-red-50 border border-red-100 rounded-2xl px-5 py-5 text-center">
        <p class="text-sm text-red-400 mb-3">{{ error }}</p>
        <button
          class="text-xs font-medium text-[#185FA5] bg-white border border-slate-200
                 rounded-full px-4 py-1.5 hover:bg-slate-50 transition-colors"
          @click="orderStore.fetchOrders(String(driverId))"
        >{{ t('order-history.retry') }}</button>
      </div>

      <!-- ── Cards ─────────────────────────────────────────── -->
      <template v-else-if="orders.length">
        <div class="flex flex-col gap-2">
          <div
            v-for="order in orders"
            :key="order.id"
            class="bg-white rounded-2xl border border-slate-100 overflow-hidden
                   transition-shadow duration-200"
            :class="expandedId === order.id ? 'shadow-md' : 'hover:shadow-sm'"
          >
            <!-- top accent stripe -->
            <div class="h-[3px] w-full bg-gradient-to-r from-[#60B8D4] to-[#185FA5]" />

            <!-- ── Collapsed header (always visible) ──────── -->
            <button
              class="w-full flex items-center gap-3 px-4 py-3 text-left"
              @click="toggle(order.id)"
            >
              <!-- Avatar -->
              <div
                class="w-9 h-9 rounded-full flex items-center justify-center
                       text-sm font-bold shrink-0"
                :class="avatarColor(order.order_number ?? 0)"
              >
                {{ initials(order.customer_name || '') }}
              </div>

              <!-- Name + tracking -->
              <div class="flex-1 min-w-0">
                <p class="text-sm font-semibold text-slate-800 truncate leading-tight">
                  {{ order.customer_name || '—' }}
                </p>
                <p class="text-[11px] text-slate-400 mt-0.5 font-mono">
                  {{ order.tracking_number }}
                  <span class="text-slate-300 mx-1">·</span>
                  #{{ order.order_number }}
                </p>
              </div>

              <!-- Delivered badge -->
              <span class="inline-flex items-center gap-1 text-[10px] font-semibold shrink-0
                           text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-full">
                <svg class="w-2.5 h-2.5" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7"/>
                </svg>
                {{ t('order-history.delivered') }}
              </span>

              <!-- Chevron -->
              <svg
                class="w-4 h-4 text-slate-400 shrink-0 transition-transform duration-200"
                :class="expandedId === order.id ? 'rotate-180' : ''"
                fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"
              >
                <path stroke-linecap="round" stroke-linejoin="round" d="M19 9l-7 7-7-7"/>
              </svg>
            </button>

            <!-- ── Expanded details ─────────────────────────── -->
            <div
              v-show="expandedId === order.id"
              class="px-4 pb-4 flex flex-col gap-3 border-t border-slate-100"
            >
              <!-- Service row -->
              <div class="flex items-center justify-between pt-3">
                <div class="flex items-center gap-2">
                  <svg class="w-3.5 h-3.5 text-slate-400 shrink-0" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2"/>
                  </svg>
                  <span class="text-xs font-medium text-slate-700">{{ order.service_name || '—' }}</span>
                  <span v-if="order.service_express" class="text-[10px] font-semibold text-amber-600 bg-amber-50 border border-amber-100 px-1.5 py-0.5 rounded-full">
                    {{ t('order-history.express') }}
                  </span>
                </div>
                <span class="text-[10px] font-semibold border px-2 py-0.5 rounded-full text-sky-700 bg-sky-50 border-sky-100">
                  {{ order.collection_status || '—' }}
                </span>
              </div>

              <!-- Address -->
              <div class="flex items-start gap-2">
                <svg class="w-3.5 h-3.5 text-slate-400 mt-0.5 shrink-0" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z"/>
                  <circle cx="12" cy="9" r="2.5"/>
                </svg>
                <p class="text-xs text-slate-500 leading-snug">
                  {{ order.address_details || 'No address' }}
                </p>
              </div>

              <!-- Pickup + Delivery grid -->
              <div class="grid grid-cols-2 gap-2">
                <div class="bg-slate-50 rounded-xl px-3 py-2.5">
                  <p class="text-[10px] text-slate-400 mb-0.5">{{ t('order-history.pickup') }}</p>
                  <p class="text-xs font-semibold text-slate-700">{{ formatPickupDate(order.pickup_date) }}</p>
                  <p class="text-[11px] text-slate-500">{{ order.pickup_time || '—' }}</p>
                </div>
                <div class="bg-slate-50 rounded-xl px-3 py-2.5">
                  <p class="text-[10px] text-slate-400 mb-0.5">{{ t('order-history.delivery_window') }}</p>
                  <p class="text-xs font-semibold text-slate-700">{{ order.delivered_time || '—' }}</p>
                  <p class="text-[11px] text-slate-400">
                    {{ order.weight_kg ? order.weight_kg + ' kg' : 'Weight TBD' }}
                  </p>
                </div>
              </div>

              <!-- Notes -->
              <div v-if="order.collection_notes" class="flex items-start gap-2 bg-amber-50 border border-amber-100 rounded-xl px-3 py-2">
                <svg class="w-3.5 h-3.5 text-amber-400 mt-0.5 shrink-0" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/>
                </svg>
                <p class="text-[11px] text-amber-700">{{ order.collection_notes }}</p>
              </div>

              <!-- Footer: payment + total -->
              <div class="flex items-center justify-between pt-1 border-t border-slate-100">
                <div class="flex items-center gap-2">
                  <span
                    class="text-[10px] font-semibold border px-2.5 py-1 rounded-full"
                    :class="paymentClass(order.payment_status)"
                  >
                    {{ order.payment_status || '—' }}
                  </span>
                  <span class="text-[11px] text-slate-400">
                    Fee: {{ formatCurrency(order.delivery_fee) }}
                  </span>
                </div>
                <div class="text-right">
                  <p v-if="order.total_amount" class="text-sm font-bold text-slate-800">
                    {{ formatCurrency(order.total_amount) }}
                  </p>
                  <p v-else class="text-xs text-slate-400 italic">{{ t('order-history.total_pending') }}</p>
                  <p class="text-[10px] text-slate-400">{{ formatDate(order.created_at) }}</p>
                </div>
              </div>
            </div>

          </div>
        </div>
      </template>

      <!-- ── Empty ─────────────────────────────────────────── -->
      <div v-else class="flex flex-col items-center py-20 gap-2 text-center">
        <div class="w-16 h-16 rounded-full bg-white border border-slate-100 flex items-center justify-center mb-2 shadow-sm">
          <svg class="w-7 h-7 text-slate-300" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round"
              d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2
                 M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"/>
          </svg>
        </div>
        <p class="text-sm font-semibold text-slate-500">
          {{ search ? t('order-history.no_results_found') : t('order-history.no_completed_orders_yet') }}
        </p>
        <p class="text-xs text-slate-400">
          {{ search ? t('order-history.try_a_different_keyword') : t('order-history.delivered_orders_will_show_up_here') }}
        </p>
        <button v-if="search" class="mt-2 text-xs text-[#60B8D4] underline underline-offset-2" @click="search = ''">
          {{ t('order-history.clear_search') }}
        </button>
      </div>

    </div>
  </div>
</template>