<script setup lang="ts">
import { LayoutDashboard, ShoppingBag, Wallet, User } from 'lucide-vue-next'

const route = useRoute()

const navs = [
  { name: 'Home',    path: '/',             icon: LayoutDashboard },
  { name: 'Orders',  path: '/my-orders',    icon: ShoppingBag },
  { name: 'History', path: '/order-history', icon: Wallet },
  { name: 'Profile', path: '/profile',      icon: User },
]
</script>

<template>
  <nav class="lg:hidden fixed bottom-0 inset-x-0 bg-white border-t border-gray-100 z-40 shadow-[0_-4px_12px_rgba(0,0,0,0.03)]" style="padding-bottom: env(safe-area-inset-bottom)">
    <div class="flex items-center justify-around py-2">
      <NuxtLink
        v-for="nav in navs"
        :key="nav.path"
        :to="nav.path"
        class="flex-1 flex flex-col items-center py-1 transition-all duration-200"
        :class="route.path === nav.path ? 'text-blue-600' : 'text-gray-300'"
      >
        <div class="relative">
          <component
            :is="nav.icon"
            :size="20"
            :stroke-width="route.path === nav.path ? 2.5 : 2"
          />
          <span
            v-if="nav.badge"
            class="absolute -top-1.5 -right-2.5 bg-red-500 text-white text-[9px] font-bold px-1.5 py-0.5 rounded-full ring-2 ring-white"
          >
            {{ nav.badge }}
          </span>
        </div>
        <span class="text-[9px] font-bold mt-1 uppercase tracking-tight">{{ nav.name }}</span>
      </NuxtLink>
    </div>
  </nav>
</template>