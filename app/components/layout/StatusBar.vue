<script setup lang="ts">
// No logic needed effectively, just a layout container for now
</script>

<template>
  <div class="flex items-center justify-between py-2 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
    <div class="flex items-center gap-4">
      <slot name="left" />
      <slot />
    </div>
    <div class="flex items-center gap-4">
      <slot name="right" />
    </div>
  </div>
</template>
