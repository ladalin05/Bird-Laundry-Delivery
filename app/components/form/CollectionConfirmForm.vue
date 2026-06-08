<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useAuthStore } from '@/stores/auth'

import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input }  from '@/components/ui/input'
import { Label }  from '@/components/ui/label'
import { Loader2, CheckCircle2, UserCircle2, Hash } from 'lucide-vue-next'

// ============================================================
// PROPS / EMITS
// ============================================================
const props = defineProps<{
  open: boolean
  request: Record<string, any> | null
  isSubmitting: boolean
}>()

const emit = defineEmits<{
  'update:open': [boolean]
  submit: [payload: Record<string, any>]
}>()

// ============================================================
// COMPOSABLES
// ============================================================
const auth = useAuthStore()

// ============================================================
// CONSTANTS
// ============================================================
const DELIVERY_FEE = 2.5

// ============================================================
// STATE
// ============================================================
const trackingNumber = ref('')
const weight_kg      = ref('')

// ============================================================
// INIT ON OPEN
// ============================================================
watch(() => props.open, (val) => {
  if (val) {
    weight_kg.value      = ''
    trackingNumber.value = generateTracking()
  }
}, { immediate: true })

// ============================================================
// HELPERS
// ============================================================
function generateTracking() {
  const now    = new Date()
  const year   = now.getFullYear().toString().slice(2)
  const month  = String(now.getMonth() + 1).padStart(2, '0')
  const day    = String(now.getDate()).padStart(2, '0')
  const random = Math.floor(100000 + Math.random() * 900000)
  return `TRK-${year}${month}${day}-${random}`
}

const fmt = (n: number) =>
  n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

// ============================================================
// COMPUTED
// ============================================================
const basePrice = computed(() => Number(props.request?.service_price ?? 0))
const weight    = computed(() => Number(weight_kg.value) || 0)
const subtotal  = computed(() => weight.value * basePrice.value)
const total     = computed(() => subtotal.value + DELIVERY_FEE)
const isValid   = computed(() => weight.value > 0)

// ============================================================
// SUBMIT — emit payload to parent
// ============================================================
function handleConfirm() {
  if (!props.request?.id || !isValid.value) return

  emit('submit', {
    collection_request_id: props.request.id,
    customer_id:           props.request.customer_id,
    service_id:            props.request.service_id,
    assigned_employee_id:  auth.driver?.id,
    tracking_number:       trackingNumber.value,
    weight_kg:             weight.value,
    subtotal_amount:       subtotal.value,
    delivery_fee:          DELIVERY_FEE,
    total_amount:          total.value,
    status:                'PENDING',
  })
}
</script>

<template>
  <Dialog :open="open" @update:open="(v) => emit('update:open', v)">
    <DialogContent class="max-w-lg p-0 gap-0">

      <!-- HEADER -->
      <DialogHeader class="px-6 py-4 border-b">
        <DialogTitle class="flex items-center gap-2 text-base font-semibold">
          <CheckCircle2 class="w-4 h-4 text-primary" />
          Confirm Collection Request
        </DialogTitle>
      </DialogHeader>

      <div class="px-6 py-5 space-y-5 overflow-y-auto max-h-[70vh]">

        <!-- REQUEST SUMMARY -->
        <div class="rounded-lg border bg-muted/40 text-sm divide-y">
          <div class="px-4 py-3">
            <p class="text-xs text-muted-foreground mb-0.5">Customer</p>
            <p class="font-medium">{{ request?.customer_name }}</p>
            <p class="text-xs text-muted-foreground">{{ request?.customer_phone }}</p>
          </div>
          <div class="px-4 py-3">
            <p class="text-xs text-muted-foreground mb-0.5">Address</p>
            <p>{{ request?.address_details || '—' }}</p>
          </div>
          <div class="px-4 py-3">
            <p class="text-xs text-muted-foreground mb-0.5">Service</p>
            <div class="flex items-center gap-1.5">
              <span class="font-medium">{{ request?.service_name }}</span>
              <span class="text-muted-foreground">· ${{ request?.service_price }}/kg</span>
              <span
                v-if="request?.service_express"
                class="px-1.5 py-0.5 rounded text-[8px] font-black border tracking-tighter bg-amber-50 text-amber-600 border-amber-100"
              >EXPRESS</span>
            </div>
          </div>
        </div>

        <!-- TRACKING NUMBER (read-only) -->
        <div class="space-y-1.5">
          <Label class="text-xs text-muted-foreground">Tracking Number</Label>
          <div class="flex items-center gap-2 px-3 py-2.5 rounded-lg border bg-muted/30">
            <Hash class="w-3.5 h-3.5 text-muted-foreground shrink-0" />
            <span class="font-mono text-sm tracking-wide text-foreground select-all">
              {{ trackingNumber }}
            </span>
          </div>
        </div>

        <!-- CONFIRMED BY -->
        <div class="space-y-1.5">
          <Label class="text-xs text-muted-foreground">Confirmed by</Label>
          <div class="flex items-center gap-2 px-3 py-2 rounded-lg border bg-muted/30">
            <UserCircle2 class="w-4 h-4 text-muted-foreground shrink-0" />
            <div>
              <p class="text-sm font-medium leading-none">{{ auth.driver?.name }}</p>
              <p class="text-xs text-muted-foreground mt-0.5">{{ auth.driver?.email }}</p>
            </div>
          </div>
        </div>

        <!-- WEIGHT -->
        <div class="space-y-1.5">
          <Label for="weight" class="text-xs text-muted-foreground">
            Weight <span class="text-destructive">*</span>
          </Label>
          <div class="relative">
            <Input
              id="weight"
              v-model="weight_kg"
              type="number"
              min="0"
              step="0.1"
              placeholder="0.0"
              class="pr-9"
            />
            <span class="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">kg</span>
          </div>
        </div>

        <!-- PRICE BREAKDOWN -->
        <div class="rounded-lg border text-sm divide-y">
          <div class="flex justify-between px-4 py-2.5 text-muted-foreground">
            <span>Subtotal ({{ weight }} kg × ${{ basePrice }})</span>
            <span class="text-foreground">${{ fmt(subtotal) }}</span>
          </div>
          <div class="flex justify-between px-4 py-2.5 text-muted-foreground">
            <span>Delivery fee</span>
            <span class="text-foreground">${{ fmt(DELIVERY_FEE) }}</span>
          </div>
          <div class="flex justify-between px-4 py-3 font-semibold">
            <span>Total</span>
            <span>${{ fmt(total) }}</span>
          </div>
        </div>

      </div>

      <!-- FOOTER -->
      <DialogFooter class="px-6 py-4 border-t flex gap-2">
        <Button variant="outline" class="flex-1" :disabled="isSubmitting" @click="emit('update:open', false)">
          Cancel
        </Button>
        <Button class="flex-1" :disabled="isSubmitting || !isValid" @click="handleConfirm">
          <Loader2 v-if="isSubmitting" class="w-4 h-4 mr-2 animate-spin" />
          {{ isSubmitting ? 'Confirming…' : 'Confirm Order' }}
        </Button>
      </DialogFooter>

    </DialogContent>
  </Dialog>
</template>