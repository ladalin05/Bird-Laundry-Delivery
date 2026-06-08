<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { useAuthStore } from '~/stores/auth'
import { Languages, Check, LogOut, Pencil } from 'lucide-vue-next'

const authStore = useAuthStore()
const { t, locale, setLocale } = useI18n()

const locales: { code: 'en' | 'km'; name: string }[] = [
    { code: 'en', name: t('profile.english') },
    { code: 'km', name: t('profile.khmer') }
]

const currentLocale = computed(() => locale.value)

const handleLanguageChange = (code: 'en' | 'km') => {
  setLocale(code)
}

const userData = computed(() => ({
  name: authStore.driver?.name || 'Driver',
  email: authStore.driver?.email || '',
  phone: authStore.driver?.phone || '',
  vehicle_info: authStore.driver?.vehicle_info || '',
}))

// Edit state
const isEditing = ref(false)
const editForm = ref({ name: '', email: '', phone: '', vehicle_info: '' })

const openEdit = () => {
  editForm.value = { ...userData.value }
  isEditing.value = true
}

const cancelEdit = () => {
  isEditing.value = false
}

const saveEdit = async () => {
  // await authStore.updateProfile(editForm.value)
  isEditing.value = false
}

const handleLogout = async () => {
  await authStore.logout()
}
</script>

<template>
  <div class="p-4 lg:p-8 max-w-2xl mx-auto">

    <!-- Header -->
    <div class="flex items-center justify-between mb-6">
      <h1 class="hidden lg:block text-xl font-medium text-gray-900">
        {{ t('profile.title') }}
      </h1>

      <!-- Language switcher — same pattern as NavBar -->
      <div class="ml-auto flex items-center gap-1 bg-gray-100 rounded-xl p-1">
        <Languages class="w-4 h-4 text-gray-400 ml-1.5" />
        <button
          v-for="loc in locales"
          :key="loc.code"
          :class="[
            'flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all',
            currentLocale === loc.code
              ? 'bg-white text-blue-600 shadow-sm'
              : 'text-gray-500 hover:text-gray-700',
          ]"
          @click="handleLanguageChange(loc.code)"
        >
          <Check v-if="currentLocale === loc.code" class="w-3 h-3" />
          {{ loc.name }}
        </button>
      </div>
    </div>

    <!-- Profile card -->
    <div class="card mb-4 text-center">
      <div class="w-16 h-16 rounded-full bg-blue-400 flex items-center justify-center text-white text-xl font-medium mx-auto mb-3">
        {{ userData.name.slice(0, 2).toUpperCase() }}
      </div>
      <p class="text-base font-medium text-gray-900">{{ userData.name }}</p>
      <div class="flex items-center justify-center gap-1.5 mt-1">
        <span class="w-2 h-2 rounded-full bg-blue-400 inline-block"></span>
        <span class="text-xs text-blue-600">{{ t('profile.onDuty') }}</span>
      </div>
    </div>

    <!-- Details / Edit -->
    <div class="card mb-4">
      <div class="flex items-center justify-between mb-3">
        <p class="text-sm font-medium text-gray-900">{{ t('profile.accountDetails') }}</p>
        <button
          v-if="!isEditing"
          class="flex items-center gap-1 text-xs text-blue-500 hover:text-blue-700 transition-colors"
          @click="openEdit"
        >
          <Pencil class="w-3.5 h-3.5" />
          {{ t('profile.editProfile') }}
        </button>
      </div>

      <!-- View mode -->
      <div v-if="!isEditing" class="space-y-3">
        <div class="flex justify-between items-center">
          <span class="text-xs text-gray-400">{{ t('profile.phone') }}</span>
          <span class="text-sm text-gray-700">{{ userData.phone }}</span>
        </div>
        <div class="flex justify-between items-center">
          <span class="text-xs text-gray-400">{{ t('profile.email') }}</span>
          <span class="text-sm text-gray-700">{{ userData.email }}</span>
        </div>
        <div class="flex justify-between items-center">
          <span class="text-xs text-gray-400">{{ t('profile.vehicle') }}</span>
          <span class="text-sm text-gray-700">{{ userData.vehicle_info }}</span>
        </div>
      </div>

      <!-- Edit mode -->
      <div v-else class="space-y-3">
        <div class="edit-field">
          <label class="text-xs text-gray-400">{{ t('profile.name') }}</label>
          <input v-model="editForm.name" class="edit-input" type="text" />
        </div>
        <div class="edit-field">
          <label class="text-xs text-gray-400">{{ t('profile.phone') }}</label>
          <input v-model="editForm.phone" class="edit-input" type="tel" />
        </div>
        <div class="edit-field">
          <label class="text-xs text-gray-400">{{ t('profile.email') }}</label>
          <input v-model="editForm.email" class="edit-input" type="email" />
        </div>
        <div class="edit-field">
          <label class="text-xs text-gray-400">{{ t('profile.vehicle') }}</label>
          <input v-model="editForm.vehicle_info" class="edit-input" type="text" />
        </div>
        <div class="flex gap-2 pt-2">
          <button
            class="flex-1 py-2 rounded-xl text-sm font-medium text-white bg-blue-500 hover:bg-blue-600 transition-colors"
            @click="saveEdit"
          >
            {{ t('profile.saveChanges') }}
          </button>
          <button
            class="flex-1 py-2 rounded-xl text-sm font-medium text-gray-500 border border-gray-200 hover:bg-gray-50 transition-colors"
            @click="cancelEdit"
          >
            {{ t('profile.cancel') }}
          </button>
        </div>
      </div>
    </div>

    <!-- Sign out -->
    <div class="space-y-2">
      <button
        class="w-full text-left flex items-center gap-2 px-4 py-3 rounded-xl text-sm font-medium text-red-500 border border-red-100 hover:bg-red-50 transition-colors"
        @click="handleLogout"
      >
        <LogOut class="w-4 h-4" />
        {{ t('profile.signOut') }}
      </button>
    </div>
  </div>
</template>

<style scoped>
.card {
  @apply bg-white rounded-2xl p-4 shadow-sm border border-gray-100;
}
.edit-field {
  @apply flex flex-col gap-1;
}
.edit-input {
  @apply w-full text-sm text-gray-700 border border-gray-200 rounded-lg px-3 py-2
         focus:outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-100 transition-colors;
}
</style>