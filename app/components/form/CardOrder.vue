
<script setup lang="ts">
    const props = defineProps<{ order: any }>()

    const iconBg = computed(() => {
        if (props.order.status === 'done') return 'bg-green-50'
        if (props.order.type === 'Pickup') return 'bg-blue-50'
        return 'bg-blue-50'
    })
    const iconColor = computed(() => {
        if (props.order.status === 'done') return 'text-green-600'
        if (props.order.type === 'Pickup') return 'text-blue-600'
        return 'text-blue-600'
    })
    const pillClass = computed(() => {
        if (props.order.status === 'done')      return 'bg-green-50 text-green-700'
        if (props.order.status === 'scheduled') return 'bg-amber-50 text-amber-700'
        if (props.order.type === 'Pickup')      return 'bg-blue-50 text-blue-700'
        return 'bg-blue-50 text-blue-800'
    })
</script>

<template>
  <div class="card flex items-center gap-3" :class="order.status === 'active' ? 'border-l-[3px] border-l-brand-400 rounded-l-none' : ''">
    <!-- Icon -->
    <div class="w-9 h-9 rounded-xl flex items-center justify-center shrink-0" :class="iconBg">
      <svg class="w-4 h-4" :class="iconColor" fill="currentColor" viewBox="0 0 24 24">
        <path v-if="order.status === 'done'" d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41L9 16.17z"/>
        <path v-else-if="order.type === 'Pickup'" d="M20 7h-4V5l-2-2h-4L8 5v2H4c-1.1 0-2 .9-2 2v5c0 .75.4 1.43 1 1.8V19c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2v-3.2c.6-.37 1-1.05 1-1.8V9c0-1.1-.9-2-2-2z"/>
        <path v-else d="M20 6h-2.18c.07-.44.18-.88.18-1.33C18 2.99 16.54 2 14.99 2c-.98 0-1.84.5-2.49 1.26L12 4l-.5-.74C10.85 2.5 9.99 2 9.01 2 7.45 2 6 3 6 4.67c0 .45.1.89.18 1.33H4c-1.11 0-1.99.89-1.99 2L2 19c0 1.11.89 2 2 2h16c1.11 0 2-.89 2-2V8c0-1.11-.89-2-2-2z"/>
      </svg>
    </div>

    <!-- Info -->
    <div class="flex-1 min-w-0">
      <p class="text-sm font-medium text-gray-900">#{{ order.id }}</p>
      <p class="text-xs text-gray-400 truncate">{{ order.address }}</p>
      <p class="text-xs text-gray-400 mt-0.5">{{ order.bags }} bag{{ order.bags > 1 ? 's' : '' }}</p>
    </div>

    <!-- Status + time -->
    <div class="text-right shrink-0">
      <span class="status-pill" :class="pillClass">{{ order.type }}</span>
      <p class="text-[11px] text-gray-400 mt-1">{{ order.time }}</p>
    </div>
  </div>
</template>