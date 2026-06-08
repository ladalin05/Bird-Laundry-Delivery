<script setup>
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()
const props = defineProps({
  weight:           { type: Number, required: true },
  isUploading:      { type: Boolean, default: false },
  uploadError:      { type: String, default: '' },
  basePriceFirstKg: { type: Number, default: 0 },
  incrementPerKg:   { type: Number, default: 0 },
  deliveryBaseFee:  { type: Number, default: 0 },
  maxWeightKg:      { type: Number, default: 10 },
  minWeightKg:      { type: Number, default: 0.5 },
})


const emit = defineEmits(['update:weight', 'update:image', 'next', 'prev'])

const inputError = ref('')
const imageError = ref('')
const previewUrl = ref(null)
const isDragging = ref(false)

const laundryTotal = computed(() => {
  const w = props.weight
  if (w <= 0) return 0
  if (w <= 1) return props.basePriceFirstKg
  return props.basePriceFirstKg + (w - 1) * props.incrementPerKg
})

const grandTotal = computed(() => laundryTotal.value + props.deliveryBaseFee)
const barWidth   = computed(() => Math.min((props.weight / props.maxWeightKg) * 100, 100))
const isValid    = computed(() =>
  !isNaN(props.weight) &&
  props.weight >= props.minWeightKg &&
  props.weight <= props.maxWeightKg,
)

const fmt = (n) => Math.round(n).toLocaleString()

function onInput(e) {
  const val = parseFloat(e.target.value)
  if (e.target.value === '' || isNaN(val)) {
    inputError.value = ''
    return
  }
  if (val < props.minWeightKg || val > props.maxWeightKg) {
    inputError.value = `Enter a value between ${props.minWeightKg} and ${props.maxWeightKg} kg`
  } else {
    inputError.value = ''
    emit('update:weight', val)
  }
}

function handleFile(file) {
  imageError.value = ''
  if (!file) return

  if (!file.type.startsWith('image/')) {
    imageError.value = 'Only image files are allowed'
    return
  }

  if (file.size > 5 * 1024 * 1024) {
    imageError.value = 'Image must be under 5MB'
    return
  }

  const reader = new FileReader()
  reader.onload = (e) => {
    previewUrl.value = e.target.result
  }
  reader.readAsDataURL(file)

  emit('update:image', file)
}

function onFileInput(e) {
  handleFile(e.target.files?.[0])
}

function onDrop(e) {
  isDragging.value = false
  handleFile(e.dataTransfer.files?.[0])
}

function removeImage() {
  previewUrl.value = null
  imageError.value = ''
  emit('update:image', null)
}
</script>

<template>
  <div class="flex flex-col gap-4">
    <div class="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm">

      <!-- Image Upload -->
      <div class="mb-6">
        <p class="text-sm font-bold text-slate-900 mb-2">
          {{ t('pickup.upload_laundry_photo') }} <span class="text-red-400">*</span>
        </p>

        <!-- Preview -->
        <div v-if="previewUrl" class="relative mb-2">
          <img
            :src="previewUrl"
            alt="Laundry preview"
            class="w-full h-48 object-cover rounded-xl border border-slate-200"
          />
          <button
            type="button"
            class="absolute top-2 right-2 bg-white border border-slate-200 text-slate-500 rounded-full w-7 h-7 flex items-center justify-center text-sm shadow hover:bg-red-50 hover:text-red-500 transition-colors"
            @click="removeImage"
          >
            ✕
          </button>
        </div>

        <!-- Drop zone -->
        <label
          v-else
          for="image-input"
          class="flex flex-col items-center justify-center w-full h-36 rounded-xl border-2 border-dashed cursor-pointer transition-colors"
          :class="
            isDragging
              ? 'border-blue-400 bg-blue-50'
              : 'border-slate-200 bg-slate-50 hover:border-blue-300 hover:bg-blue-50'
          "
          @dragover.prevent="isDragging = true"
          @dragleave.prevent="isDragging = false"
          @drop.prevent="onDrop"
        >
          <span class="text-3xl mb-1">📷</span>
          <span class="text-sm font-semibold text-slate-600">{{ t('pickup.tap_to_take_upload_photo') }}</span>
          <span class="text-xs text-slate-400 mt-0.5">JPG, PNG, WEBP · max 5MB</span>
          <input
            id="image-input"
            type="file"
            accept="image/*"
            capture="environment"
            class="hidden"
            @change="onFileInput"
          />
        </label>

        <p v-if="imageError" class="text-xs text-red-500 mt-1">{{ imageError }}</p>
      </div>

      <!-- Weight Section -->
      <div class="mb-6">
        <p class="text-sm font-bold text-slate-900 mb-4">{{ t('pickup.weigh_the_laundry') }}</p>

        <!-- Weight display -->
        <div class="bg-blue-50 border-2 border-blue-300 rounded-xl p-6 text-center mb-4">
          <span class="text-5xl font-extrabold text-blue-900 leading-none">
            {{ isValid ? (props.weight % 1 === 0 ? props.weight : props.weight.toFixed(1)) : '–' }}
          </span>
          <span class="text-xl font-bold text-blue-600 ml-1">kg</span>
        </div>

        <!-- Input row -->
        <div class="flex items-start gap-3 mb-6">
          <label for="weight-input" class="text-sm text-slate-500 mt-2.5 whitespace-nowrap">
            {{ t('pickup.enter_weight') }}
          </label>
          <div class="flex flex-col">
            <input
              id="weight-input"
              type="number"
              :min="props.minWeightKg"
              :max="props.maxWeightKg"
              step="0.5"
              :value="props.weight"
              placeholder="e.g. 3.5"
              class="w-28 px-3 py-2 rounded-lg border text-lg font-semibold text-center text-slate-800 bg-white outline-none transition-all focus:ring-2 focus:ring-blue-400 focus:border-blue-400"
              :class="inputError ? 'border-red-400' : 'border-slate-200'"
              @input="onInput"
            />
            <p v-if="inputError" class="text-xs text-red-500 mt-1">{{ inputError }}</p>
          </div>
          <span class="text-xs text-slate-400 mt-3">{{ props.minWeightKg }}–{{ props.maxWeightKg }} kg</span>
        </div>
      </div>

      <!-- Summary -->
      <div class="border-t border-slate-100 pt-4">
        <div class="flex justify-between items-center mb-1.5">
          <span class="text-sm text-slate-500">{{ t('pickup.estimated_total') }}</span>
          <span class="text-xs text-slate-400">
            {{ isValid ? fmt(laundryTotal) : '–' }} ៛ {{ t('pickup.laundry') }} +
            {{ fmt(props.deliveryBaseFee) }} ៛ {{ t('pickup.delivery') }}
          </span>
        </div>
        <p class="text-3xl font-extrabold text-slate-900 mb-3">
          {{ isValid ? fmt(grandTotal) : '–' }} ៛
        </p>

        <div class="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden mb-1.5">
          <div
            class="h-full bg-blue-500 rounded-full transition-all duration-500"
            :style="{ width: isValid ? barWidth + '%' : '0%' }"
          />
        </div>
        <p class="text-[10px] font-bold uppercase tracking-widest text-slate-400">
          {{ isValid ? (props.weight % 1 === 0 ? props.weight : props.weight.toFixed(1)) : '–' }}/{{ props.maxWeightKg }} kg {{ t('pickup.recommended_max') }}
        </p>
      </div>
    </div>

    <!-- Actions -->
    <div class="flex flex-col gap-2">
      <div class="flex gap-2.5">
        <button
          class="flex-[2] bg-white border border-slate-200 text-slate-500 py-3.5 rounded-xl text-[15px] font-bold cursor-pointer hover:bg-slate-50 transition-colors"
          type="button"
          @click="emit('prev')"
        >
          ← {{ t('pickup.back') }}
        </button>
        <button
          class="flex-[3] py-3.5 rounded-xl text-[15px] font-bold transition-all duration-200"
          :class="
            isValid && !props.isUploading
              ? 'bg-blue-500 text-white cursor-pointer hover:bg-blue-600 active:scale-[0.98] shadow-[0_4px_12px_rgba(59,130,246,0.25)]'
              : 'bg-slate-100 text-slate-400 cursor-not-allowed'
          "
          type="button"
          :disabled="!isValid || props.isUploading"
          @click="emit('next')"
        >
          <span v-if="props.isUploading">{{ t('pickup.uploading') }}... ⏳</span>
          <span v-else>{{ t('pickup.review_order') }} →</span>
        </button>
      </div>

      <p v-if="props.uploadError" class="text-xs text-red-500 text-center">
        {{ props.uploadError }}
      </p>
    </div>
  </div>
</template>