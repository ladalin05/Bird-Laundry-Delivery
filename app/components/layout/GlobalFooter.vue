<script setup lang="ts">

const year = new Date().getFullYear()
</script>

<template>
    <footer
        class="py-4 px-6 flex justify-between items-center text-sm text-muted-foreground bg-page transition-all duration-300">
        <i18n-t keypath="footer.copyright" tag="div" scope="global">
            <template #year>{{ year }}</template>
            <template #ministry>
                <span class="text-primary font-bold">{{ $t('footer.ministry') }}</span>
            </template>
        </i18n-t>
        <i18n-t keypath="footer.developed_by" tag="div" scope="global">
            <template #dtu>
                <span class="text-primary font-bold">{{ $t('footer.dtu') }}</span>
            </template>
        </i18n-t>
    </footer>
</template>
