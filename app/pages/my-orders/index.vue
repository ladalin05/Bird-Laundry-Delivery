<script setup lang="ts">
  import { computed, ref, onMounted } from 'vue'
  import { useRouter } from 'vue-router'
  import OrderCard from '@/components/pickup/OrderCard.vue'
  import { useOrderStore } from '@/stores/orders'
  import { useAuthStore } from '@/stores/auth'
  import { useI18n } from 'vue-i18n'


  const router     = useRouter()
  const authStore  = useAuthStore()
  const driverId   = computed(() => authStore.driver?.id)
  const { t } = useI18n()

  const orderStore = useOrderStore()
  const orders     = computed(() => orderStore.orders)
  const loading    = computed(() => orderStore.loading)
  const error      = computed(() => orderStore.error)
  
  onMounted(async () => await orderStore.fetchOrders(String(driverId.value)))

  // ── Navigate to Google Maps ────────────────────────────────
  async function goToRouteMap() {
    const mappable = (orders.value || [])
      .filter(o =>
        o.address_lat &&
        o.address_lng &&
        o.status === 'picking-up'
      )

    if (!mappable.length) return

    // ── Get driver's current location ──────────────────────
    const getDriverLocation = (): Promise<{ lat: number; lng: number }> => {
      return new Promise((resolve) => {
        if (!navigator.geolocation) {
          // Fallback to Phnom Penh if geolocation not supported
          resolve({ lat: 11.5564, lng: 104.9282 })
          return
        }
        navigator.geolocation.getCurrentPosition(
          (pos) => resolve({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
          ()    => resolve({ lat: 11.5564, lng: 104.9282 }), // fallback on deny/error
          { timeout: 6000 }
        )
      })
    }

    const driverPos = await getDriverLocation()

    // ── Build URL ───────────────────────────────────────────
    const origin      = `${driverPos.lat},${driverPos.lng}`           // driver location
    const destination = `${mappable[mappable.length - 1].address_lat},${mappable[mappable.length - 1].address_lng}` // last stop
    const waypoints   = mappable
      .slice(0, -1)   // all stops except last become waypoints
      .map(o => `${o.address_lat},${o.address_lng}`)
      .join('|')

    const url = `https://www.google.com/maps/dir/?api=1`
      + `&origin=${origin}`
      + `&destination=${destination}`
      + (waypoints ? `&waypoints=${waypoints}` : '')
      + `&travelmode=driving`

    window.open(url, '_blank')
  }

  // ── Tabs ───────────────────────────────────────────────────
  const activeTab = ref('all')

  const STATUS_MAP: Record<string, string[]> = {
    all:      [],
    pending:  ['pending'],
    pickedup: ['picking-up', 'picked-up'],
    done:     ['delivered'],
  }

  const today = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Phnom_Penh' });

  const filteredOrders = computed(() => {
    const statuses = STATUS_MAP[activeTab.value]
    
    const todayOrders = (orders.value || []).filter(o => {
      const pickupDate = o.pickup_date?.slice(0, 10)
      return pickupDate >= today
    })

    if (!statuses.length) {
      return todayOrders.filter(o => o.status !== 'delivered')
    }
    return todayOrders.filter(o => o.status && statuses.includes(o.status))
  })

  const tabs = computed(() => {
    const count = (key: string) =>
      (filteredOrders.value || []).filter(o => o.status && STATUS_MAP[key].includes(o.status)).length

    return [
      { key: 'all',      label: t('my-orders.all'),       count: (filteredOrders.value || []).length },
      { key: 'pending',  label: t('my-orders.pending'),   count: count('pending')    },
      { key: 'pickedup', label: t('my-orders.picked_up'), count: count('pickedup')   },
    ]
  })

  // ── Pinned orders ──────────────────────────────────────────
  const pinnedOrders = computed(() => 
    (filteredOrders.value ? filteredOrders.value.filter(o => o.is_pinned) : [])
  )

  // ── Only picking-up orders with coordinates (for map button badge) ───
  const mappableCount = computed(() =>
    (filteredOrders.value || []).filter(o => 
      o.address_lat && 
      o.address_lng && 
      o.status === 'picking-up'
    ).length
  )
</script>

<template>
  <div class="min-h-screen bg-slate-50">

    <!-- ── Hero ─────────────────────────────────────────────── -->
    <div class="relative px-5 pt-8 pb-16 overflow-hidden bg-[#185FA5] ">
      <!-- Decorative circle -->
      <div class="absolute -top-12 -right-12 w-52 h-52 rounded-full bg-white/5 pointer-events-none" />
      <div class="absolute bottom-0 left-0 right-0 h-10 bg-slate-50 rounded-t-[28px]" />

      <div class="relative z-10 max-w-lg mx-auto">
        <p class="text-[10px] font-semibold uppercase tracking-[0.15em] text-[#60B8D4]/50 mb-1">
          {{ t('my-orders.my_orders') }}
        </p>
        <h1 class="text-2xl font-semibold text-white tracking-tight mb-5">
          {{ t('my-orders.my_orders') }}
        </h1>

        <!-- Quick stats -->
        <div class="grid grid-cols-3 gap-2">
          <div class="bg-white/5 border border-white/8 rounded-xl px-3 py-2.5">
            <div class="text-xl font-semibold text-white">{{ filteredOrders?.length ?? 0 }}</div>
            <div class="text-[10px] uppercase tracking-wide text-white/35 mt-0.5">{{ t('my-orders.total_today') }}</div>
          </div>
          <div class="bg-white/5 border border-white/8 rounded-xl px-3 py-2.5">
            <div class="text-xl font-semibold text-white">
              {{ filteredOrders?.filter(o => o.status === 'pending').length ?? 0 }}
            </div>
            <div class="text-[10px] uppercase tracking-wide text-white/35 mt-0.5">{{ t('my-orders.pending') }}</div>
          </div>
          <div class="bg-white/5 border border-white/8 rounded-xl px-3 py-2.5">
            <div class="text-xl font-semibold text-white">
              {{ filteredOrders?.filter(o => ['picking-up','picked-up'].includes(o.status)).length ?? 0 }}
            </div>
            <div class="text-[10px] uppercase tracking-wide text-white/35 mt-0.5">{{ t('my-orders.picked_up') }}</div>
          </div>
        </div>
      </div>
    </div>

    <!-- ── Body ──────────────────────────────────────────────── -->
    <div class="px-4 pb-16 max-w-lg mx-auto">

      <!-- Tracking banner -->
      <div
        v-if="pinnedOrders.length"
        class="mt-4 mb-3 flex items-center gap-2.5 rounded-2xl bg-[#60B8D4]/8 border border-[#60B8D4]/20 px-4 py-3"
      >
        <span class="h-2 w-2 rounded-full bg-[#60B8D4] animate-pulse shrink-0"></span>
        <span class="text-[12px] font-semibold text-[#60B8D4]">
          {{ t('my-orders.tracking') }} {{ pinnedOrders.length }} {{t('my-orders.order')}}
        </span>
        <span class="text-[11px] text-[#60B8D4]/50">· {{ t('my-orders.pinned_to_top') }}</span>
      </div>

      <!-- Tabs + Map button -->
      <div class="flex items-center gap-2 mt-4 mb-4">
        <div class="flex gap-1.5 overflow-x-auto pb-1 scrollbar-hide flex-1">
          <button
            v-for="tab in tabs"
            :key="tab.key"
            class="shrink-0 text-[12px] font-medium px-3.5 py-1.5 rounded-full border transition-colors duration-150"
            :class="activeTab === tab.key
              ? 'bg-[#60B8D4] text-[#0B1221] border-[#60B8D4] font-semibold'
              : 'bg-transparent text-white/40 border-white/10 hover:border-white/20'"
            @click="activeTab = tab.key"
          >
            {{ tab.label }}
            <span class="ml-1 font-mono text-[10px] opacity-60">{{ tab.count }}</span>
          </button>
        </div>

        <button
          v-if="mappableCount > 0"
          class="shrink-0 flex items-center gap-1.5 text-[12px] font-semibold px-3 py-1.5 rounded-full
                 bg-[#185FA5] text-white border border-[#185FA5]/80 hover:bg-[#1a6ab8] transition-colors shadow-sm"
          @click="goToRouteMap"
        >
          <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
            <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z"/>
            <circle cx="12" cy="9" r="2.5"/>
          </svg>
          {{ t('my-orders.map') }}
          <span class="bg-white/20 rounded-full px-1.5 py-0.5 text-[10px] font-mono leading-none">{{ mappableCount }}</span>
        </button>
      </div>

      <!-- Loading -->
      <div v-if="loading" class="flex flex-col items-center justify-center py-16 gap-3">
        <div class="h-7 w-7 rounded-full border-2 border-[#60B8D4] border-t-transparent animate-spin"></div>
        <p class="text-[13px] text-white/30">{{ t('my-orders.loading') }}</p>
      </div>

      <!-- Error -->
      <div v-else-if="error" class="rounded-2xl bg-red-500/10 border border-red-500/20 px-4 py-5 text-center">
        <p class="text-[13px] text-red-400">{{ error }}</p>
        <button
          class="mt-2 text-[12px] text-[#60B8D4] underline underline-offset-2"
          @click="orderStore.fetchOrders(driverId)"
        >
          {{ t('my-orders.retry') }}
        </button>
      </div>

      <!-- Orders list -->
      <div v-else class="flex flex-col gap-2.5">
        <template v-if="filteredOrders?.length">
          <OrderCard
            v-for="order in filteredOrders"
            :key="order.id"
            :order="order"
          />
        </template>
        <div v-else class="text-center text-white/25 py-14 text-[13px]">
          {{ t('my-orders.no_orders_found') }}
        </div>
      </div>

    </div>

  </div>
</template>