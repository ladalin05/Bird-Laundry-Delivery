<script setup lang="ts">
import { useAuthStore } from '@/stores/auth'

const authStore = useAuthStore()

const driverName = computed(() => authStore.driver?.name || 'Driver')

const initials = computed(() =>
  driverName.value
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)
)
</script>

<template>
  <header class="lg:hidden bg-white border-b border-gray-100 px-4 py-3 flex items-center justify-between sticky top-0 z-30">

    <!-- Left: Greeting -->
    <div>
      <p class="text-[10px] text-gray-400 font-semibold uppercase tracking-widest">Good morning,</p>
      <p class="text-[15px] font-bold text-gray-900 leading-tight">{{ driverName }}</p>
    </div>

    <!-- Right: Badge + Avatar -->
    <div class="flex items-center gap-2.5">
      <div class="flex items-center gap-1.5 bg-blue-50 text-blue-600 text-[9px] font-bold px-2.5 py-1.5 rounded-full border border-blue-100 tracking-wide">
        <span class="w-1.5 h-1.5 rounded-full bg-blue-400 animate-pulse" />
        ON DUTY
      </div>
      <div class="w-[34px] h-[34px] rounded-full bg-gradient-to-br from-blue-500 to-cyan-400 flex items-center justify-center text-white text-[11px] font-bold ring-2 ring-blue-50">
        {{ initials }}
      </div>
    </div>

  </header>
</template>