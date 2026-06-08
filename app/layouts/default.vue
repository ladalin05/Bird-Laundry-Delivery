<script setup lang="ts">
import Sidebar from '@/components/layout/Sidebar.vue'
import MobileHeader from '@/components/layout/MobileHeader.vue'
import BottomNav from '@/components/layout/BottomNav.vue'
</script>

<template>
  <div class="min-h-screen bg-slate-50 flex flex-col lg:flex-row">
    <Sidebar />
    <div class="flex-1 flex flex-col min-w-0">
      <MobileHeader />
      <main class="flex-1 min-w-0 pb-20 lg:pb-0">
        <slot />
      </main>
    </div>
    <BottomNav />
  </div>
</template>