<script setup lang="ts">
import { useAlertStore } from '@/stores/alert'
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from '@/components/ui/alert-dialog'

const alertStore = useAlertStore()
</script>

<template>
    <AlertDialog :open="alertStore.isOpen" @update:open="alertStore.isOpen = $event">
        <AlertDialogContent>
            <AlertDialogHeader>
                <AlertDialogTitle>{{ alertStore.title }}</AlertDialogTitle>
                <AlertDialogDescription v-if="alertStore.description">
                    {{ alertStore.description }}
                </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
                <AlertDialogCancel @click="alertStore.handleCancel">
                    {{ alertStore.cancelText }}
                </AlertDialogCancel>
                <AlertDialogAction
                    :class="alertStore.variant === 'destructive' ? 'bg-destructive text-destructive-foreground hover:bg-destructive/90' : ''"
                    @click="alertStore.handleConfirm">
                    {{ alertStore.confirmText }}
                </AlertDialogAction>
            </AlertDialogFooter>
        </AlertDialogContent>
    </AlertDialog>
</template>
