<script setup>
import { ref, computed, toRef } from 'vue'
import { useRouter } from 'vue-router'
import { useOrderStore } from '@/stores/orders'
import { useAuthStore } from '@/stores/auth'
import { useUploadStore } from '@/stores/upload'
import { useI18n } from 'vue-i18n'

const props = defineProps({
  order: {
    type: Object,
    required: true,
  },
})

const order     = toRef(props, 'order')
const isOpen    = ref(false)
const router    = useRouter()
const store     = useOrderStore()
const authStore = useAuthStore()
const uploadStore = useUploadStore()

const { t } = useI18n()

const driver = computed(() => authStore.driver)

function fmtKhr(n) {
  if (!n) return '—'
  return new Intl.NumberFormat('km-KH', {
    style: 'currency',
    currency: 'KHR',
    maximumFractionDigits: 0,
  }).format(n)
}

const hasCoords      = computed(() => !!order.value.address_lat && !!order.value.address_lng)
const showCoordInput = ref(false)
const inputLat       = ref('')
const inputLng       = ref('')
const coordError     = ref('')
const savingCoords   = ref(false)

function onEditCoords() {
  inputLat.value       = order.value.address_lat ?? ''
  inputLng.value       = order.value.address_lng ?? ''
  coordError.value     = ''
  showCoordInput.value = true
}

function onCancelCoords() {
  showCoordInput.value = false
  coordError.value     = ''
}

function parseGoogleMapsUrl(url) {
  const patterns = [
    /@(-?\d+\.\d+),(-?\d+\.\d+)/,
    /[?&]q=(-?\d+\.\d+),(-?\d+\.\d+)/,
    /[?&]ll=(-?\d+\.\d+),(-?\d+\.\d+)/,
  ]
  for (const re of patterns) {
    const m = url.match(re)
    if (m) return { lat: m[1], lng: m[2] }
  }
  return null
}

function onLatInput(e) {
  const val = e.target.value.trim()
  if (val.startsWith('http')) {
    const parsed = parseGoogleMapsUrl(val)
    if (parsed) {
      inputLat.value   = parsed.lat
      inputLng.value   = parsed.lng
      coordError.value = ''
      return
    }
  }
  inputLat.value = val
}

async function onSaveCoords() {
  coordError.value = ''
  const lat = parseFloat(inputLat.value)
  const lng = parseFloat(inputLng.value)

  if (isNaN(lat) || lat < -90  || lat > 90)  { coordError.value = 'Invalid latitude (must be -90 to 90)';    return }
  if (isNaN(lng) || lng < -180 || lng > 180) { coordError.value = 'Invalid longitude (must be -180 to 180)'; return }

  savingCoords.value = true
  try {
    await store.updateOrderCoords({ order_id: order.value.id, lat, lng })
    await store.fetchOrders(driver.value.id)
    showCoordInput.value = false
  } catch (e) {
    coordError.value = e?.message ?? t('orders.coord_error')
  } finally {
    savingCoords.value = false
  }
}

async function onUseMyLocation() {
  coordError.value = ''
  if (!navigator.geolocation) {
    coordError.value = t('orders.geolocation_error')
    return
  }
  navigator.geolocation.getCurrentPosition(
    (pos) => {
      inputLat.value = pos.coords.latitude.toFixed(6)
      inputLng.value = pos.coords.longitude.toFixed(6)
    },
    () => {
      coordError.value = t('orders.location_error')
    },
  )
}

const mapsUrl = computed(() => {
  if (!hasCoords.value) return null
  return `https://www.google.com/maps?q=${order.value.address_lat},${order.value.address_lng}`
})

const tripTypeBadge = computed(() =>
  order.value.trip_type === 'COLLECTION'
    ? 'bg-[#EEEDFE] text-[#3C3489]'
    : 'bg-[#EAF3DE] text-[#27500A]',
)

const tripStatusBadge = computed(() => {
  const map = {
    'pending':    'bg-amber-100 text-amber-600',
    'picking-up': 'bg-blue-100 text-blue-600',
    'picked-up':  'bg-cyan-100 text-cyan-600',
    'operation':  'bg-teal-100 text-teal-600',
    'packaged':   'bg-indigo-100 text-indigo-600',
    'delivering': 'bg-purple-100 text-purple-600',
    'delivered':  'bg-green-100 text-green-600',
    'cancelled':  'bg-red-100 text-red-600',
  }
  return map[order.value.status] ?? 'bg-gray-100 text-gray-500'
})

const paymentBadge = computed(() =>
  order.value.payment_status === 'PAID'
    ? 'bg-[#EAF3DE] text-[#27500A]'
    : 'bg-[#FAEEDA] text-[#633806]',
)

const statusLabelMap = {
  'pending':    'Pending',
  'picking-up': 'Picking Up',
  'picked-up':  'Picked Up',
  'operation':  'Operation',
  'packaged':   'Packaged',
  'delivering': 'Delivering',
  'delivered':  'Delivered',
  'cancelled':  'Cancelled',
}

const formattedStatus = computed(
  () => statusLabelMap[order.value.status] ?? order.value.status ?? '—'
)

const statusSlug = computed(() => order.value.status)

const showConfirm    = computed(() => statusSlug.value?.toLowerCase() === 'pending')
const showPickup     = computed(() => statusSlug.value?.toLowerCase() === 'picking-up')
const showDropoff    = computed(() => statusSlug.value?.toLowerCase() === 'picked-up')
const showDelivering = computed(() => statusSlug.value?.toLowerCase() === 'packaged')
const showDelivered  = computed(() => statusSlug.value?.toLowerCase() === 'delivering')

const isCompleted = computed(() => statusSlug.value === 'delivered')
const isCancelled = computed(() => statusSlug.value === 'cancelled')

const isPinned = computed(() => order.value.is_pinned === true)
const pinning  = ref(false)

// ── Track input panel ──────────────────────────────────────
const showTrackInput   = ref(false)
const trackOrderInput  = ref('')
const trackError       = ref('')
const trackingManually = ref(false)

function onPinToTop() {
  if (pinning.value) return
  trackOrderInput.value = order.value.order_number ?? ''
  trackError.value      = ''
  showTrackInput.value  = true
}

async function confirmPinToTop() {
  const num = trackOrderInput.value;
  if (!num) {
    trackError.value = 'Please enter an order number.'
    return
  }
  trackingManually.value = true
  trackError.value       = ''
  try {
    await store.pinOrderToTop({ driver_id: driver.value.id, order_id: order.value.id, num: Number(num) })
    await store.fetchOrders(driver.value.id)
    showTrackInput.value = false
  } catch (e) {
    trackError.value = e?.message ?? t('my-orders.tracking_error') ?? 'Failed to track. Please try again.'
  } finally {
    trackingManually.value = false
  }
}

function cancelTrackInput() {
  showTrackInput.value  = false
  trackOrderInput.value = ''
  trackError.value      = ''
}

async function onUnpin() {
  if (pinning.value) return
  pinning.value = true
  try {
    await store.unpinOrder({ driver_id: driver.value.id, order_id: order.value.id })
    await store.fetchOrders(driver.value.id)
  } finally {
    pinning.value = false
  }
}

async function onConfirm() {
  await store.confirmOrder({ order_id: order.value.id, driver_id: driver.value.id })
  await store.fetchOrders(driver.value.id)
}

function onPickupClick() {
  router.push(`/pickup/${order.value.id}`)
}

async function onDropoff() {
  await store.dropoffOrder(order.value.id)
  await store.fetchOrders(driver.value.id)
}

async function completeOrder() {
  await store.completeOrder(order.value.id)
  await store.fetchOrders(driver.value.id)
}

// ── Delivering modal ───────────────────────────────────────
const showDeliveringModal  = ref(false)
const deliveryImage        = ref(null)
const deliveryImagePreview = ref(null)
const deliveryImageError   = ref('')
const isUploadingDelivery  = ref(false)

function openDeliveringModal() {
  deliveryImage.value        = null
  deliveryImagePreview.value = null
  deliveryImageError.value   = ''
  showDeliveringModal.value  = true
}

function closeDeliveringModal() {
  if (isUploadingDelivery.value) return
  showDeliveringModal.value = false
}

function handleDeliveryFile(file) {
  deliveryImageError.value = ''
  if (!file) return
  if (!file.type.startsWith('image/')) {
    deliveryImageError.value = 'Only image files are allowed.'
    return
  }
  if (file.size > 5 * 1024 * 1024) {
    deliveryImageError.value = 'Image must be under 5MB.'
    return
  }
  deliveryImage.value = file
  const reader = new FileReader()
  reader.onload = (ev) => { deliveryImagePreview.value = ev.target.result }
  reader.readAsDataURL(file)
}

function onDeliveryFileInput(e) {
  handleDeliveryFile(e.target.files?.[0])
}

function removeDeliveryImage() {
  deliveryImage.value        = null
  deliveryImagePreview.value = null
  deliveryImageError.value   = ''
}

async function deliveringOrder() {
  if (!deliveryImage.value) {
    deliveryImageError.value = 'Please upload a photo first.'
    return
  }
  isUploadingDelivery.value = true
  deliveryImageError.value  = ''
  try {
    const uploaded = await uploadStore.uploadImage(deliveryImage.value)
    await store.deliveredOrder(order.value.id, uploaded.id)
    await store.fetchOrders(driver.value.id)
    showDeliveringModal.value = false
  } catch (e) {
    deliveryImageError.value = e?.message ?? 'Failed. Please try again.'
  } finally {
    isUploadingDelivery.value = false
  }
}
</script>

<template>
  <div
    class="mb-2.5 overflow-hidden rounded-xl border bg-white transition-all"
    :class="isPinned ? 'border-[#60B8D4] ring-1 ring-[#60B8D4]/30' : 'border-gray-200'"
  >
    <!-- Pinned bar -->
    <div v-if="isPinned" class="flex items-center gap-1.5 bg-[#60B8D4]/10 px-3.5 py-1.5">
      <svg class="h-3 w-3 text-[#60B8D4]" viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/>
      </svg>
      <span class="text-[11px] font-semibold tracking-wide text-[#185FA5]">
        {{ t('my-orders.tracking') }} — #{{ order.order_number }}
      </span>
    </div>

    <!-- Header -->
    <div class="flex cursor-pointer items-start justify-between px-3.5 py-3" @click="isOpen = !isOpen">
      <div class="flex min-w-0 flex-1 items-start gap-2">
        <span class="mt-0.5 shrink-0 flex items-center justify-center w-5 h-5 rounded-full bg-gray-100 text-[10px] font-bold text-gray-500">
          {{ order.order_number }}
        </span>
        <span
          v-if="order.trip_type"
          class="mt-0.5 shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-medium"
          :class="tripTypeBadge"
        >
          {{ order.trip_type }}
        </span>
        <div class="min-w-0">
          <div class="truncate text-[13px] font-medium text-gray-900">{{ order.tracking_number }}</div>
          <div class="mt-0.5 text-[12px] text-gray-500">{{ order.customer_name }} · {{ order.service_name }}</div>
        </div>
      </div>
      <div class="ml-2 flex shrink-0 flex-col items-end gap-1.5">
        <span class="rounded-full px-2.5 py-0.5 text-[11px] font-medium" :class="tripStatusBadge">
          {{ formattedStatus }}
        </span>
        <span class="mt-0.5 text-[11px] text-gray-400">{{ isOpen ? '▲' : '▼' }}</span>
      </div>
    </div>

    <!-- Body -->
    <div v-if="isOpen" class="border-t border-gray-100 px-3.5 py-3">

      <!-- Location -->
      <div class="mb-2.5 flex items-start gap-2 rounded-lg bg-gray-50 px-3 py-2.5">
        <div class="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#E6F1FB]">
          <svg class="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="#185FA5" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M12 21s-7-6.5-7-11a7 7 0 0114 0c0 4.5-7 11-7 11z"/>
            <circle cx="12" cy="10" r="2"/>
          </svg>
        </div>
        <div class="min-w-0 flex-1">
          <div class="mb-0.5 text-[12px] text-gray-500">{{ t('my-orders.customer_address') }}</div>
          <div class="text-[13px] leading-snug text-gray-900">{{ order.address_details }}</div>

          <div v-if="hasCoords" class="mt-0.5 flex items-center gap-2">
            <span class="font-mono text-[11px] text-gray-400">
              {{ order.address_lat }}, {{ order.address_lng }}
            </span>
            <button
              class="text-[11px] text-[#60B8D4] hover:text-[#185FA5] underline transition-colors"
              @click.stop="onEditCoords"
            >
              {{ t('my-orders.edit') }}
            </button>
          </div>

          <div v-else class="mt-1.5 flex items-center gap-2">
            <span class="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-medium text-amber-700">
              ⚠ No coordinates
            </span>
            <button
              class="text-[11px] font-medium text-[#60B8D4] hover:text-[#185FA5] underline transition-colors"
              @click.stop="onEditCoords"
            >
              {{ t('my-orders.add_location') }}
            </button>
          </div>
        </div>
      </div>

      <!-- Coordinate input panel -->
      <div v-if="showCoordInput" class="mb-2.5 rounded-lg border border-[#60B8D4]/40 bg-[#F0F8FC] px-3 py-3">
        <div class="mb-2 text-[12px] font-semibold text-[#185FA5]">📍 {{ t('my-orders.set_coordinates') }}</div>
        <div class="mb-2 text-[11px] text-gray-500">
          {{ t('my-orders.paste_google_maps_link') }}
        </div>
        <div class="flex gap-2 mb-2">
          <div class="flex-1">
            <label class="mb-0.5 block text-[11px] text-gray-500">{{ t('my-orders.latitude') }}</label>
            <input
              :value="inputLat"
              type="text"
              inputmode="decimal"
              placeholder="e.g. 11.5564"
              class="w-full rounded-lg border border-gray-200 bg-white px-2.5 py-1.5 text-[13px] text-gray-900 outline-none focus:border-[#60B8D4] focus:ring-1 focus:ring-[#60B8D4]/30"
              @input="onLatInput"
            />
          </div>
          <div class="flex-1">
            <label class="mb-0.5 block text-[11px] text-gray-500">{{ t('my-orders.longitude') }}</label>
            <input
              v-model="inputLng"
              type="text"
              inputmode="decimal"
              placeholder="e.g. 104.9282"
              class="w-full rounded-lg border border-gray-200 bg-white px-2.5 py-1.5 text-[13px] text-gray-900 outline-none focus:border-[#60B8D4] focus:ring-1 focus:ring-[#60B8D4]/30"
            />
          </div>
        </div>
        <button
          class="mb-2 flex w-full items-center justify-center gap-1.5 rounded-lg border border-dashed border-[#60B8D4] py-1.5 text-[12px] font-medium text-[#185FA5] hover:bg-[#E6F1FB] transition-colors"
          @click.stop="onUseMyLocation"
        >
          <svg class="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="12" cy="12" r="3"/>
            <path d="M12 2v3M12 19v3M2 12h3M19 12h3"/>
            <circle cx="12" cy="12" r="9" stroke-dasharray="2 3"/>
          </svg>
          {{ t('my-orders.use_my_location') }}
        </button>
        <div v-if="coordError" class="mb-2 rounded-lg bg-red-50 px-2.5 py-1.5 text-[12px] text-red-500">
          {{ coordError }}
        </div>
        <div class="flex gap-2">
          <button
            :disabled="savingCoords"
            class="flex-1 rounded-lg bg-[#60B8D4] py-1.5 text-[13px] font-semibold text-white hover:bg-[#4aa8c4] disabled:opacity-60 transition-colors"
            @click.stop="onSaveCoords"
          >
            {{ savingCoords ? t('my-orders.saving') : t('my-orders.save') }}
          </button>
          <button
            class="rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-[13px] text-gray-500 hover:bg-gray-50 transition-colors"
            @click.stop="onCancelCoords"
          >
            {{ t('my-orders.cancel') }}
          </button>
        </div>
      </div>

      <!-- Meta -->
      <div class="mb-2.5 gap-2.5 text-[12px] text-gray-500">
        <p class="flex">
          <span>{{ t('my-orders.fee') }}: <strong class="font-medium text-gray-900">{{ fmtKhr(order.delivery_fee) }}</strong></span>
          <span v-if="order.weight_kg" class="ms-4">{{ t('my-orders.weight') }}: <strong class="font-medium text-gray-900">{{ order.weight_kg }} kg</strong></span>
        </p>
        <p class="flex">
          <span v-if="order.pickup_time">{{ t('my-orders.pickup') }}: <strong class="font-medium text-gray-900">{{ order.pickup_time }}</strong></span>
          <span v-if="order.delivered_time" class="ms-4">{{ t('my-orders.delivery') }}: <strong class="font-medium text-gray-900">{{ order.delivered_time }}</strong></span>
        </p>
        <p>
          <span class="rounded-full px-2 py-0.5 text-[11px] font-medium" :class="paymentBadge">
            {{ order.payment_status }}
          </span>
        </p>
      </div>

      <!-- Collection notes -->
      <div v-if="order.collection_notes" class="mb-2.5 text-[12px] text-gray-500">
        {{ t('my-orders.note') }}: <span class="text-gray-900">{{ order.collection_notes }}</span>
      </div>

      <!-- Bottom row: map + pin -->
      <div class="flex items-center gap-2">
        <a v-if="hasCoords && mapsUrl"
          :href="mapsUrl"
          target="_blank"
          rel="noreferrer"
          class="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-[13px] text-gray-800 no-underline hover:bg-gray-50"
        >
          <svg class="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M12 21s-7-6.5-7-11a7 7 0 0114 0c0 4.5-7 11-7 11z"/>
            <circle cx="12" cy="10" r="2"/>
          </svg>
          {{ t('my-orders.open_in_maps') }}
        </a>
        <button
          v-else
          class="inline-flex items-center gap-1.5 rounded-lg border border-dashed border-amber-300 bg-amber-50 px-3 py-1.5 text-[13px] text-amber-700 hover:bg-amber-100 transition-colors"
          @click.stop="onEditCoords"
        >
          {{ t('my-orders.add_coordinates') }}
        </button>

        <button
          v-if="!isPinned"
          :disabled="trackingManually"
          class="inline-flex items-center gap-1.5 rounded-lg border border-[#60B8D4] px-3 py-1.5 text-[13px] font-medium text-[#185FA5] hover:bg-[#E6F1FB] transition-colors disabled:opacity-50"
          @click.stop="onPinToTop"
        >
          📌 {{ t('my-orders.track_this') }}
        </button>
        <button
          v-else
          :disabled="pinning"
          class="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 px-3 py-1.5 text-[13px] text-gray-400 hover:bg-gray-50 transition-colors disabled:opacity-50"
          @click.stop="onUnpin"
        >
          {{ pinning ? '...' : t('my-orders.untrack') }}
        </button>
      </div>

      <!-- ── Track order input panel ── -->
      <div v-if="showTrackInput" class="mt-2.5 rounded-lg border border-[#60B8D4]/40 bg-[#F0F8FC] px-3 py-3">
        <div class="mb-1.5 text-[12px] font-semibold text-[#185FA5]">
          📌 {{ t('my-orders.track_this') }}
        </div>
        <div class="mb-2">
          <label class="mb-0.5 block text-[11px] text-gray-500">
            {{ t('my-orders.order_number') ?? 'Order number' }}
          </label>
          <input
            v-model="trackOrderInput"
            type="number"
            inputmode="numeric"
            placeholder="e.g. 00123"
            class="w-full rounded-lg border border-gray-200 bg-white px-2.5 py-1.5 text-[13px] text-gray-900 outline-none focus:border-[#60B8D4] focus:ring-1 focus:ring-[#60B8D4]/30"
          />
        </div>
        <div v-if="trackError" class="mb-2 rounded-lg bg-red-50 px-2.5 py-1.5 text-[12px] text-red-500">
          {{ trackError }}
        </div>
        <div class="flex gap-2">
          <button
            :disabled="trackingManually"
            class="flex-1 rounded-lg bg-[#60B8D4] py-1.5 text-[13px] font-semibold text-white hover:bg-[#4aa8c4] disabled:opacity-60 transition-colors"
            @click.stop="confirmPinToTop"
          >
            {{ trackingManually ? t('my-orders.tracking') + '...' : '📌 ' + (t('my-orders.track_this') ?? 'Track this') }}
          </button>
          <button
            :disabled="trackingManually"
            class="rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-[13px] text-gray-500 hover:bg-gray-50 disabled:opacity-60 transition-colors"
            @click.stop="cancelTrackInput"
          >
            {{ t('my-orders.cancel') }}
          </button>
        </div>
      </div>

      <!-- Action buttons -->
      <button v-if="showConfirm"
        class="mt-2.5 w-full rounded-lg bg-[#60B8D4] px-4 py-2 text-[13px] font-medium text-white hover:bg-[#4aa8c4] active:scale-95 transition-all"
        @click.stop="onConfirm">
        {{ t('my-orders.confirm_order') }}
      </button>

      <button v-if="showPickup"
        class="mt-2.5 w-full rounded-lg bg-[#3C3489] px-4 py-2 text-[13px] font-medium text-white hover:bg-[#322d72] active:scale-95 transition-all"
        @click.stop="onPickupClick">
        🚚 {{ t('my-orders.picking_up') }}
      </button>

      <button v-if="showDropoff"
        class="mt-2.5 w-full rounded-lg bg-[#0e7490] px-4 py-2 text-[13px] font-medium text-white hover:bg-[#0c6980] active:scale-95 transition-all"
        @click.stop="onDropoff">
        📦 {{ t('my-orders.picked_up') }}
      </button>

      <button v-if="showDelivering"
        class="mt-2.5 w-full rounded-lg bg-[#4338ca] px-4 py-2 text-[13px] font-medium text-white hover:bg-[#3730a3] active:scale-95 transition-all"
        @click.stop="openDeliveringModal">
        📫 {{ t('my-orders.delivery_back') }}
      </button>

      <button v-if="showDelivered"
        class="mt-2.5 w-full rounded-lg bg-[#7e22ce] px-4 py-2 text-[13px] font-medium text-white hover:bg-[#6b21a8] active:scale-95 transition-all"
        @click.stop="completeOrder">
        🛵 {{ t('my-orders.complete_order') }}
      </button>

      <div v-if="isCompleted" class="mt-2.5 flex items-center gap-2 rounded-lg bg-[#EAF3DE] px-4 py-2.5">
        <span class="text-base">✅</span>
        <div>
          <div class="text-[13px] font-medium text-[#27500A]">{{ t('my-orders.order_delivered') }}</div>
          <div v-if="order.delivered_time" class="text-[11px] text-[#3d6e18]">{{ t('my-orders.delivered_at') }} {{ order.delivered_time }}</div>
        </div>
      </div>

      <div v-if="isCancelled" class="mt-2.5 flex items-center gap-2 rounded-lg bg-[#FCEBEB] px-4 py-2.5">
        <span class="text-base">❌</span>
        <div class="text-[13px] font-medium text-[#791F1F]">{{ t('my-orders.order_cancelled') }}</div>
      </div>

    </div>
  </div>

  <!-- ── Delivering modal (centered) ── -->
  <Teleport to="body">
    <Transition
      enter-active-class="transition duration-200 ease-out"
      enter-from-class="opacity-0"
      enter-to-class="opacity-100"
      leave-active-class="transition duration-150 ease-in"
      leave-from-class="opacity-100"
      leave-to-class="opacity-0"
    >
      <div
        v-if="showDeliveringModal"
        class="fixed inset-0 z-50 flex items-center justify-center px-4"
        style="background: rgba(0,0,0,0.5)"
        @click.self="closeDeliveringModal"
      >
        <Transition
          enter-active-class="transition duration-200 ease-out"
          enter-from-class="opacity-0 scale-95"
          enter-to-class="opacity-100 scale-100"
          leave-active-class="transition duration-150 ease-in"
          leave-from-class="opacity-100 scale-100"
          leave-to-class="opacity-0 scale-95"
        >
          <div
            v-if="showDeliveringModal"
            class="w-full max-w-sm rounded-2xl bg-white p-5 shadow-xl"
          >
            <!-- Header -->
            <div class="mb-1 flex items-center justify-between">
              <p class="text-[15px] font-bold text-gray-900">📷 {{ t('my-orders.upload_proof') }}</p>
              <button
                class="flex h-7 w-7 items-center justify-center rounded-full text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition-colors"
                :disabled="isUploadingDelivery"
                @click.stop="closeDeliveringModal"
              >
                ✕
              </button>
            </div>
            <p class="mb-4 text-[12px] text-gray-500">
              {{ t('my-orders.upload_proof_note') }}
            </p>

            <!-- Image preview -->
            <div v-if="deliveryImagePreview" class="relative mb-3">
              <img
                :src="deliveryImagePreview"
                alt="Proof of return"
                class="h-52 w-full rounded-xl border border-slate-200 object-cover"
              />
              <button
                type="button"
                class="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full border border-slate-200 bg-white text-sm text-slate-500 shadow hover:bg-red-50 hover:text-red-500 transition-colors"
                @click.stop="removeDeliveryImage"
              >
                ✕
              </button>
            </div>

            <!-- Drop zone -->
            <label
              v-else
              for="delivering-image-input"
              class="mb-3 flex h-44 w-full cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-indigo-200 bg-indigo-50 transition-colors hover:border-indigo-400 hover:bg-indigo-100"
            >
              <span class="text-4xl mb-2">📷</span>
              <span class="text-[13px] font-semibold text-indigo-700">{{ t('my-orders.tap_to_take_photo') }}</span>
              <span class="mt-1 text-[11px] text-indigo-400">JPG, PNG, WEBP · max 5MB</span>
              <input
                id="delivering-image-input"
                type="file"
                accept="image/*"
                capture="environment"
                class="hidden"
                @change="onDeliveryFileInput"
              />
            </label>

            <!-- Error -->
            <div
              v-if="deliveryImageError"
              class="mb-3 rounded-lg bg-red-50 px-3 py-2 text-[12px] text-red-500"
            >
              {{ deliveryImageError }}
            </div>

            <!-- Actions -->
            <div class="flex gap-2.5">
              <button
                :disabled="isUploadingDelivery"
                class="flex-1 rounded-xl border border-gray-200 bg-white py-3 text-[13px] font-semibold text-gray-500 hover:bg-gray-50 disabled:opacity-50 transition-colors"
                @click.stop="closeDeliveringModal"
              >
                {{ t('my-orders.cancel') }}
              </button>
              <button
                :disabled="!deliveryImage || isUploadingDelivery"
                class="flex-[2] rounded-xl py-3 text-[13px] font-semibold text-white transition-all active:scale-[0.98]"
                :class="
                  deliveryImage && !isUploadingDelivery
                    ? 'bg-[#4338ca] hover:bg-[#3730a3]'
                    : 'bg-indigo-200 cursor-not-allowed'
                "
                @click.stop="deliveringOrder"
              >
                <span v-if="isUploadingDelivery" class="flex items-center justify-center gap-2">
                  <svg class="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83"/>
                  </svg>
                  {{ t('my-orders.uploading') }}...
                </span>
                <span v-else>✓ {{ t('my-orders.confirm_return') }}</span>
              </button>
            </div>
          </div>
        </Transition>
      </div>
    </Transition>
  </Teleport>
</template>