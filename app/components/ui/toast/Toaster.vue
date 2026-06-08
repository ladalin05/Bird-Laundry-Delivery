<script setup lang="ts">
import { isVNode } from 'vue'
import {
    Toast,
    ToastClose,
    ToastDescription,
    ToastProvider,
    ToastTitle,
    ToastViewport,
} from '.'
import { useToast } from './use-toast'

const { toasts } = useToast()
</script>

<template>
    <ToastProvider>
        <Toast v-for="toastItem in toasts" :key="toastItem.id" v-bind="toastItem">
            <div class="grid gap-1">
                <ToastTitle v-if="toastItem.title">
                    {{ toastItem.title }}
                </ToastTitle>
                <template v-if="toastItem.description">
                    <ToastDescription v-if="isVNode(toastItem.description)">
                        <component :is="toastItem.description" />
                    </ToastDescription>
                    <ToastDescription v-else>
                        {{ toastItem.description }}
                    </ToastDescription>
                </template>
                <component :is="toastItem.action" />
            </div>
            <ToastClose />
        </Toast>
        <ToastViewport />
    </ToastProvider>
</template>
