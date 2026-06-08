<script setup lang="ts">
import { LayoutDashboard, ShoppingBag, Wallet, User, LogOut } from 'lucide-vue-next'
import { useAuthStore } from '@/stores/auth'
import { useI18n } from 'vue-i18n'

const authStore = useAuthStore()
const route = useRoute()
const { t } = useI18n()

const userData = computed(() => ({
  name: authStore.driver?.name || 'Driver',
  email: authStore.driver?.email || '',
}))

const initials = computed(() =>
  userData.value.name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)
)

const menuItems = [
  { name: t('sidebar.dashboard'),     path: '/',             icon: LayoutDashboard },
  { name: t('sidebar.orders'),     path: '/my-orders',    icon: ShoppingBag },
  { name: t('sidebar.history'), path: '/order-history', icon: Wallet },
]

const handleLogout = async () => {
  await authStore.logout()
}
</script>

<template>
  <aside class="hidden lg:flex flex-col w-56 shrink-0 bg-white border-r border-gray-100 min-h-screen sticky top-0 h-screen">

    <!-- Logo -->
    <div class="flex items-center gap-3 px-4 py-[18px] border-b border-gray-100">
      <div class="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-400 flex items-center justify-center shrink-0">
        <svg class="w-[18px] h-[18px] text-white" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
          <circle cx="12" cy="12" r="8" />
          <path d="M12 8v4l3 3" />
        </svg>
      </div>
      <div>
        <p class="text-[13px] font-bold text-gray-900 leading-none">D2D Laundry</p>
        <p class="text-[10px] text-gray-400 font-medium mt-0.5 tracking-wide">Driver Portal</p>
      </div>
    </div>

    <!-- Main Nav -->
    <nav class="flex-1 px-2 py-4 space-y-0.5">
      <p class="text-[9px] font-bold text-gray-300 uppercase tracking-widest px-3 mb-2">{{ t('sidebar.main') }}</p>

      <NuxtLink
        v-for="item in menuItems"
        :key="item.path"
        :to="item.path"
        class="flex items-center gap-2.5 px-3 py-2 rounded-lg transition-colors text-[13px] font-medium"
        :class="route.path === item.path
          ? 'bg-blue-50 text-blue-600'
          : 'text-gray-500 hover:bg-gray-50 hover:text-gray-700'"
      >
        <component :is="item.icon" class="w-[15px] h-[15px] shrink-0" />
        <span>{{ item.name }}</span>
        <span
          v-if="item.badge"
          class="ml-auto bg-blue-500 text-white text-[9px] font-bold px-[6px] py-0.5 rounded-full"
        >
          {{ item.badge }}
        </span>
      </NuxtLink>

      <!-- Account section -->
      <div class="pt-3">
        <p class="text-[9px] font-bold text-gray-300 uppercase tracking-widest px-3 mb-2">{{ t('sidebar.account') }}</p>

        <NuxtLink
          to="/profile"
          class="flex items-center gap-2.5 px-3 py-2 rounded-lg transition-colors text-[13px] font-medium"
          :class="route.path === '/profile'
            ? 'bg-blue-50 text-blue-600'
            : 'text-gray-500 hover:bg-gray-50 hover:text-gray-700'"
        >
          <User class="w-[15px] h-[15px] shrink-0" />
          <span>{{ t('sidebar.profile') }}</span>
        </NuxtLink>

        <button
          class="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-[13px] font-medium text-red-400 hover:bg-red-50 hover:text-red-600 transition-colors mt-0.5"
          @click="handleLogout"
        >
          <LogOut class="w-[15px] h-[15px] shrink-0" />
          <span>{{ t('profile.signOut') }}</span>
        </button>
      </div>
    </nav>

    <!-- User Card -->
    <div class="mx-3 mb-4 p-3 bg-gray-50 rounded-xl border border-gray-100">
      <div class="flex items-center gap-2.5">
        <div class="w-[34px] h-[34px] rounded-full bg-gradient-to-br from-blue-500 to-cyan-400 flex items-center justify-center text-white text-[11px] font-bold shrink-0">
          {{ initials }}
        </div>
        <div class="min-w-0">
          <p class="text-[12px] font-semibold text-gray-900 truncate">{{ userData.name }}</p>
          <div class="flex items-center gap-1.5 mt-0.5">
            <span class="w-1.5 h-1.5 rounded-full bg-green-400 inline-block" />
            <span class="text-[10px] text-green-600 font-semibold">On Duty</span>
          </div>
        </div>
      </div>
    </div>

  </aside>
</template>