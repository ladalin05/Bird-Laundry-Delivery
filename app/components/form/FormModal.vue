<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { AlertCircle } from 'lucide-vue-next'

const props = withDefaults(defineProps<{
    open: boolean
    title?: string
    description?: string
    mode?: 'create' | 'edit' | 'view'
    loading?: boolean
    saveLabel?: string
    cancelLabel?: string
    showFooter?: boolean
    maxWidth?: string
    errorMessage?: string
}>(), {
    mode: 'create',
    loading: false,
    showFooter: true,
    maxWidth: 'sm:max-w-[600px]'
})

const emit = defineEmits<{
    (e: 'update:open', value: boolean): void
    (e: 'save'): void
    (e: 'close'): void
}>()

const isView = computed(() => props.mode === 'view')

const handleSave = () => {
    emit('save')
}

const handleClose = () => {
    emit('update:open', false)
    emit('close')
}

const { t } = useI18n()
</script>
<template>
    <Dialog :open="open" @update:open="handleClose">
        <DialogContent :class="maxWidth" class="rounded-xl">
            <DialogHeader class="space-y-1">
                <DialogTitle v-if="title || $slots.title" class="text-xl font-semibold tracking-tight text-primary">
                    <slot name="title">{{ title }}</slot>
                </DialogTitle>
                <DialogDescription v-if="description || $slots.description" class="text-sm text-muted-foreground">
                    <slot name="description">{{ description }}</slot>
                </DialogDescription>
            </DialogHeader>

            <Transition name="fade">
                <Alert v-if="errorMessage" variant="destructive" class="py-3">
                    <AlertCircle class="h-4 w-4" />
                    <AlertTitle>{{ t('common.error') || 'Error' }}</AlertTitle>
                    <AlertDescription>{{ errorMessage }}</AlertDescription>
                </Alert>
            </Transition>

            <div class="grid gap-4 py-4">
                <slot />
            </div>

            <DialogFooter v-if="showFooter && !isView" class="gap-2">
                <slot name="footer">
                    <Button variant="outline" @click="handleClose" class="rounded-lg h-11 px-6">
                        {{ cancelLabel || t('common.cancel') }}
                    </Button>
                    <Button :disabled="loading" @click="handleSave"
                        class="rounded-lg h-11 px-8 bg-primary hover:bg-primary/90 text-white">
                        <span v-if="loading"
                            class="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                        {{ saveLabel || (mode === 'edit' ? t('common.save') : t('common.save')) }}
                    </Button>
                </slot>
            </DialogFooter>
            <DialogFooter v-else-if="showFooter && isView" class="justify-end">
                <Button variant="outline" @click="handleClose" class="rounded-lg h-11 px-6">
                    {{ t('common.cancel') }}
                </Button>
            </DialogFooter>
        </DialogContent>
    </Dialog>
</template>
<style scoped>
.fade-enter-active,
.fade-leave-active {
    transition: opacity 0.2s ease, transform 0.2s ease;
}

.fade-enter-from,
.fade-leave-to {
    opacity: 0;
    transform: translateY(-10px);
}
</style>
