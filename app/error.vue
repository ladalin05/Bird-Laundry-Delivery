<script setup lang="ts">
import type { NuxtError } from '#app'
import { FileQuestion, ChevronLeft } from 'lucide-vue-next'
import { Button } from '@/components/ui/button'


defineProps<{
  error: NuxtError
}>()

const handleError = () => clearError({ redirect: '/' })
</script>

<template>
  <div class="h-screen w-full flex items-center justify-center bg-muted/20">
    <div class="container flex flex-col items-center justify-center text-center px-4 md:px-6 space-y-8">
      <!-- Icon/Illustration -->
      <div class="rounded-full bg-sky-100 p-8 ring-8 ring-sky-50 dark:bg-sky-900/30 dark:ring-sky-900/10">
        <FileQuestion class="h-16 w-16 text-primary dark:text-sky-400" />
      </div>

      <!-- Text Content -->
      <div class="space-y-4 max-w-[500px]">
        <h1 class="text-4xl font-extrabold tracking-tight lg:text-5xl">
          Page Not Found
        </h1>
        <p class="text-muted-foreground text-lg">
          Sorry, we couldn't find the page you're looking for. It might have been removed, renamed, or doesn't exist.
        </p>

        <!-- Error Details (Optional, good for dev) -->
        <div v-if="error.statusCode !== 404" class="text-sm text-destructive bg-destructive/10 p-2 rounded">
          Error: {{ error.message }}
        </div>
      </div>

      <!-- Actions -->
      <div class="flex items-center gap-4">
        <Button as-child size="lg" class="bg-sky-600 hover:bg-sky-700 text-white min-w-[200px]">
          <NuxtLink to="/" @click="handleError">
            <ChevronLeft class="mr-2 h-4 w-4" />
            Back to Home
          </NuxtLink>
        </Button>
      </div>
    </div>
  </div>
</template>
