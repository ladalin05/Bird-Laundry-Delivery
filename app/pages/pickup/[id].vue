<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { useOrderStore } from '@/stores/orders'
import { useUploadStore } from '@/stores/upload'
import { usePricingStore } from '@/stores/pricing'

import StepIndicator from '@/components/pickup/StepIndicator.vue'
import CustomerCard from '@/components/pickup/CustomerCard.vue'
import WeighStep from '@/components/pickup/WeighStep.vue'
import ConfirmStep from '@/components/pickup/ConfirmStep.vue'
import SuccessScreen from '@/components/pickup/SuccessScreen.vue'
import { useI18n } from 'vue-i18n'

const route = useRoute()
const orderStore = useOrderStore()
const uploadStore = useUploadStore()
const pricingStore = usePricingStore()

const currentStep = ref(1)
const isSubmitting = ref(false)
const isSuccess = ref(false)
const isLoading = ref(false)
const isUploading = ref(false)
const uploadError = ref('')
const submitError = ref('')
const orderData = ref<any>(null)
const imageFile = ref<File | null>(null)

const basePriceFirstKg = ref(0)
const { t } = useI18n()

// ---------------------------------------------------------------------------
// Data fetching
// ---------------------------------------------------------------------------

const fetchOrder = async () => {
  try {
    isLoading.value = true
    const data = await orderStore.getOrderById(route.params.id as string)
    orderData.value = data
  } catch (err) {
    console.error('Failed to load order', err)
  } finally {
    isLoading.value = false
  }
}

const fetchPricing = async () => {
  try {
    const service = await pricingStore.getPricingService(orderData.value.service_id)
    basePriceFirstKg.value = parseFloat(service?.base_price_1kg ?? '0')
  } catch (err) {
    console.error('Failed to load pricing', err)
  }
}


onMounted(async () => {
  await fetchOrder()
  await fetchPricing()
})

// ---------------------------------------------------------------------------
// Computed totals
// ---------------------------------------------------------------------------

const laundryTotal = computed(() => {
  if (!orderData.value) return 0
  const weight = orderData.value.weight ?? 0
  return weight > 0 ? basePriceFirstKg.value * weight : 0
})

const grandTotal = computed(() =>
  laundryTotal.value + parseFloat(orderData.value?.delivery_fee ?? '0')
)

// ---------------------------------------------------------------------------
// Step navigation
// ---------------------------------------------------------------------------

const nextStep = () => currentStep.value++
const prevStep = () => currentStep.value--

// ---------------------------------------------------------------------------
// Weight & image handlers
// ---------------------------------------------------------------------------

const setWeight = (w: number) => {
  if (orderData.value) orderData.value.weight = w
}

const setImage = (file: File | null) => {
  imageFile.value = file
}

const uploadImageThenNext = async () => {
  uploadError.value = ''
  try {
    const imageUrl = await uploadStore.uploadImage(imageFile.value)
    if (orderData.value) {
      orderData.value.imageUrl = imageUrl
    }
    nextStep()
  } catch (err) {
    uploadError.value = uploadStore.error || 'Upload failed'
  }
}

// ---------------------------------------------------------------------------
// Confirm & submit
// ---------------------------------------------------------------------------

const handleConfirm = async () => {
  isSubmitting.value = true
  submitError.value = ''

  try {
    await orderStore.pickupOrders({
      order_id:       orderData.value.id,
      weight:         orderData.value.weight,
      price_per_kg:   incrementPerKg.value,
      delivery_fee:   deliveryBaseFee.value,
      laundry_total:  laundryTotal.value,
      grand_total:    grandTotal.value,
      payment_status: 'UNPAID',
      order_status:   'PICKUP',
      image_url:      orderData.value.imageUrl?.url ?? null,
      asset_id:       orderData.value.imageUrl?.id  ?? null,
    })

    isSuccess.value = true
  } catch (err: any) {
    submitError.value = err?.message || 'Something went wrong. Please try again.'
  } finally {
    isSubmitting.value = false
  }
}

// ---------------------------------------------------------------------------
// Reset (after success)
// ---------------------------------------------------------------------------

const reset = () => {
  currentStep.value  = 1
  isSubmitting.value = false
  isSuccess.value    = false
  isUploading.value  = false
  uploadError.value  = ''
  submitError.value  = ''
  imageFile.value    = null
  if (orderData.value) {
    orderData.value.weight   = 2
    orderData.value.imageUrl = null
  }
}
</script>

<template>
  <div class="min-h-screen bg-slate-50 px-4 py-6">
    <div class="max-w-[480px] mx-auto">

      <NuxtLink
        to="/my-orders"
        class="inline-flex items-center gap-1.5 text-[13px] font-semibold text-slate-500 no-underline mb-6 hover:text-slate-900 transition-colors"
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
          stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <polyline points="15 18 9 12 15 6" />
        </svg>
        {{ t('pickup.back_to_orders') }}
      </NuxtLink>

      <div v-if="isLoading" class="text-center py-12 text-sm text-slate-400">
        {{ t('pickup.loading_order') }}
      </div>

      <template v-else-if="orderData">
        <StepIndicator v-if="!isSuccess" :current-step="currentStep" />

        <Transition name="fade" mode="out-in">
          <!-- Step 1: Customer info -->
          <CustomerCard
            v-if="currentStep === 1 && !isSuccess"
            :order="orderData"
            @next="nextStep"
          />

          <!-- Step 2: Weight input + photo upload -->
          <WeighStep
            v-else-if="currentStep === 2 && !isSuccess"
            :weight="orderData.weight"
            :is-uploading="isUploading"
            :upload-error="uploadError"
            :base-price-first-kg="basePriceFirstKg"
            :increment-per-kg="incrementPerKg"
            :delivery-base-fee="deliveryBaseFee"
            @update:weight="setWeight"
            @update:image="setImage"
            @next="uploadImageThenNext"
            @prev="prevStep"
          />

          <!-- Step 3: Confirm -->
          <ConfirmStep
            v-else-if="currentStep === 3 && !isSuccess"
            :order="orderData"
            :laundry-total="laundryTotal"
            :grand-total="grandTotal"
            :is-submitting="isSubmitting"
            :submit-error="submitError"
            @prev="prevStep"
            @confirm="handleConfirm"
          />

          <!-- Success -->
          <SuccessScreen
            v-else-if="isSuccess"
            :order="orderData"
            :grand-total="grandTotal"
            @reset="reset"
          />
        </Transition>
      </template>

      <div v-else class="text-center py-12 text-sm text-slate-400">
        {{ t('pickup.order_not_found') }}
      </div>

    </div>
  </div>
</template>

<style scoped>
.fade-enter-active,
.fade-leave-active { transition: opacity 0.2s ease; }
.fade-enter-from,
.fade-leave-to { opacity: 0; }
</style>