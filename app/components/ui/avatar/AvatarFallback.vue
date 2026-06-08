<script setup lang="ts">
import type { AvatarFallbackProps } from "reka-ui"
import { AvatarFallback } from "reka-ui"

const props = defineProps<AvatarFallbackProps>()
</script>

<template>
  <AvatarFallback v-bind="props" class="bg-background text-primary h-full w-full flex items-center justify-center">
    <slot />
  </AvatarFallback>
</template>
