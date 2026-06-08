<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { useAuthStore } from '@/stores/auth'
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
    DropdownMenuSub,
    DropdownMenuSubTrigger,
    DropdownMenuSubContent,
} from '@/components/ui/dropdown-menu'
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { LogOut, Languages, Check, ChevronDown } from 'lucide-vue-next'
import NavBarSkeleton from './NavBarSkeleton.vue'

const authStore = useAuthStore()
const { t, locale, setLocale } = useI18n()


// Get user data from auth store
const userData = computed(() => ({
    name: authStore.user?.name || 'sopha.sum bnovatec',
    email: authStore.user?.email || 'sopha.sum@bnovatec.com',
    role: authStore.user?.role || 'User',
    avatar: null
}))

// Initials for avatar fallback
const initials = computed(() => {
    return userData.value.name
        .split(' ')
        .map(n => n[0])
        .join('')
        .toUpperCase()
        .substring(0, 2)
})

const currentLocale = computed(() => locale.value)
const locales: { code: 'en' | 'km', name: string }[] = [
    { code: 'en', name: t('profile.english') },
    { code: 'km', name: t('profile.khmer') }
]

const handleLogout = async () => {
    await authStore.logout()
}

const handleLanguageChange = (code: 'en' | 'km') => {
    setLocale(code)
}
</script>

<template>
    <nav class="fixed top-0 left-0 right-0 z-50 flex h-16 items-center border-b border-gray-100/10 dark:border-gray-800 px-6 shadow-sm navbar-bg">
        <!-- Left: Logo -->
        <div class="flex items-center gap-3">
            <span class="text-xl font-black text-white tracking-tighter uppercase italic">
                Admin <span class="text-cyan-400">Panel</span>
            </span>
        </div>

        <!-- Right: Actions -->
        <div class="ml-auto flex items-center gap-6">
            <ClientOnly>
                <DropdownMenu>
                    <DropdownMenuTrigger as-child>
                        <button class="flex items-center gap-2 hover:opacity-80 transition-opacity focus:outline-none">
                            <Avatar class="h-10 w-10 border-2 border-white/20 dark:border-gray-800">
                                <AvatarImage v-if="userData.avatar" :src="userData.avatar" />
                                <AvatarFallback class="bg-white/10 dark:bg-gray-800 text-white dark:text-gray-100 text-sm font-bold">
                                    {{ initials }}
                                </AvatarFallback>
                            </Avatar>
                        </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" class="w-80 mt-2 p-5 shadow-2xl border-gray-100/50 dark:border-gray-800 rounded-[1.5rem] bg-white dark:bg-gray-900 border">
                        <div class="flex items-center gap-4 py-1">
                            <Avatar class="h-16 w-16 text-xl border-4 border-gray-50 dark:border-gray-800 shadow-sm">
                                <AvatarImage v-if="userData.avatar" :src="userData.avatar" />
                                <AvatarFallback class="bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-gray-100 font-bold">
                                    {{ initials }}
                                </AvatarFallback>
                            </Avatar>
                            <div class="flex flex-col space-y-0.5 overflow-hidden">
                                <p class="text-lg font-bold text-gray-900 dark:text-gray-100 truncate">{{ userData.name }}</p>
                                <p class="text-sm font-semibold text-cyan-500 truncate">{{ userData.email }}</p>
                                <p class="text-[10px] font-bold uppercase tracking-wider text-gray-400 dark:text-gray-500 mt-0.5">{{ userData.role.replace('_', ' ') }}</p>
                            </div>
                        </div>
                        
                        <DropdownMenuSeparator class="my-5 bg-gray-50/50 dark:bg-gray-800" />
                        
                        <div class="space-y-4">
                            <!-- Dark Mode Toggle -->
                            <!-- <div class="flex items-center justify-between py-1 px-1 transition-colors cursor-default">
                                <div class="flex items-center gap-4">
                                    <Moon class="w-6 h-6 text-gray-500" />
                                    <span class="text-base font-bold text-gray-600 dark:text-gray-300">Dark Mode</span>
                                </div>
                                <Switch v-model:checked="isDark" />
                            </div> -->

                            <!-- Language Selector -->
                            <DropdownMenuSub>
                                <DropdownMenuSubTrigger class="flex items-center justify-between py-3.5 px-4 rounded-2xl border border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800 focus:bg-gray-50 dark:focus:bg-gray-800 cursor-pointer transition-all">
                                    <div class="flex items-center gap-3">
                                        <Languages class="w-5 h-5 text-gray-600" />
                                        <span class="text-base font-bold text-gray-600 dark:text-gray-300">{{ locales.find(l => l.code === currentLocale)?.name }}</span>
                                    </div>
                                    <ChevronDown class="w-4 h-4 text-gray-400" />
                                </DropdownMenuSubTrigger>
                                <DropdownMenuSubContent class="w-48 ml-2 mt-[-5px] rounded-xl shadow-xl">
                                    <DropdownMenuItem 
                                        v-for="loc in locales" 
                                        :key="loc.code" 
                                        class="flex items-center justify-between py-2.5 px-3 cursor-pointer"
                                        @select="handleLanguageChange(loc.code)"
                                    >
                                        <span class="text-sm font-semibold">{{ loc.name }}</span>
                                        <Check v-if="currentLocale === loc.code" class="h-4 w-4 ml-2 text-blue-600" />
                                    </DropdownMenuItem>
                                </DropdownMenuSubContent>
                            </DropdownMenuSub>
                        </div>

                        <DropdownMenuSeparator class="my-5 bg-gray-50/50 dark:bg-gray-800" />
                        
                        <!-- Logout -->
                        <div class="px-1">
                            <Button 
                                variant="ghost-destructive"
                                @click="handleLogout" 
                                class="w-full h-11 font-bold text-sm rounded-xl flex items-center justify-center gap-2 group border border-transparent hover:border-destructive/20"
                            >
                                <LogOut class="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
                                Log Out
                            </Button>
                        </div>
                    </DropdownMenuContent>
                </DropdownMenu>
                <template #fallback>
                    <NavBarSkeleton />
                </template>
            </ClientOnly>
        </div>
    </nav>
</template>

<style scoped>
.navbar-bg {
    background-image: url('/Header Pattern.svg');
    background-size: cover;
    background-position: center;
    background-repeat: no-repeat;
}
</style>
