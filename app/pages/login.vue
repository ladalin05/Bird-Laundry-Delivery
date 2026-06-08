<template>
  
  <div class="content h-screen">
    <section class="section-intro relative h-full overflow-hidden bg-[#353690]">
      <!-- Content Container -->
      <div class="relative z-10 flex h-full items-center px-12 lg:px-24">
        <div class="max-w-4xl text-left text-white">
          <h1 :class="['mb-6 text-4xl leading-tight lg:text-5xl', locale === 'km' ? 'font-moul' : 'font-bold']">
            {{ $t('user.login_head_title') }}
          </h1>
          <p :class="['mb-10 text-2xl lg:text-3xl', locale === 'km' ? 'font-hanuman' : 'font-medium']">
            {{ $t('user.login_system_title') }}
          </p>
          <div class="mt-8 max-w-sm rounded-[3rem] bg-white/10 p-10 backdrop-blur-xl border border-white/20 shadow-2xl animate-in fade-in slide-in-from-top-4 duration-500">
            <form class="space-y-6" @submit.prevent="handleLogin">
              <div class="space-y-2">
                <label class="text-xs font-black text-white/70 ml-1 uppercase tracking-widest">Email Address</label>
                <input 
                  v-model="credentials.email" 
                  type="email" 
                  placeholder="admin@example.com"
                  required
                  class="w-full rounded-2xl border border-white/10 bg-black/20 px-6 py-4 text-white placeholder-white/30 focus:outline-none focus:ring-2 focus:ring-[#2ec5b6] transition-all"
                />
              </div>
              <div class="space-y-2">
                <label class="text-xs font-black text-white/70 ml-1 uppercase tracking-widest">Password</label>
                <input 
                  v-model="credentials.password" 
                  type="password" 
                  placeholder="••••••••"
                  required
                  class="w-full rounded-2xl border border-white/10 bg-black/20 px-6 py-4 text-white placeholder-white/30 focus:outline-none focus:ring-2 focus:ring-[#2ec5b6] transition-all"
                />
              </div>
              <button 
                type="submit" 
                :disabled="authStore.loading"
                class="w-full rounded-2xl bg-[#2ec5b6] py-4 font-black text-white transition-all hover:bg-[#28b0a3] hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 flex items-center justify-center gap-3 shadow-lg shadow-[#2ec5b6]/20 mt-4"
              >
                <Loader2 v-if="authStore.loading" class="w-5 h-5 animate-spin" />
                {{ authStore.loading ? 'Signing in...' : 'Sign in to Dashboard' }}
              </button>
              <p v-if="authStore.error" class="text-center text-sm font-bold text-red-200 mt-4 bg-red-500/20 py-3 px-4 rounded-xl border border-red-500/30">
                {{ authStore.error }}
              </p>
            </form>
          </div>
        </div>
      </div>

      <!-- SVG Waves -->
      <svg class="absolute bottom-0 w-full h-[50%] z-0 pointer-events-none" viewBox="0 0 100 100" preserveAspectRatio="none">
        <path d="M0,70 C30,130 70,50 100,70 L100,100 0,100 Z" fill="#ffffff" />
      </svg>
      <svg class="absolute bottom-0 w-full h-[65%] z-0 opacity-40 pointer-events-none" viewBox="0 0 100 100" preserveAspectRatio="none">
        <path d="M0,70 C30,130 70,50 100,70 L100,100 0,100 Z" fill="#ffffff" />
      </svg>
      <svg class="absolute bottom-0 w-full h-full z-0 opacity-10 pointer-events-none" viewBox="0 0 100 100" preserveAspectRatio="none">
        <path d="M95,0 Q90,90 10,100 L100,100 100,0 Z" fill="#ffffff" />
      </svg>
      <div class="absolute inset-0 bg-gradient-to-br from-[#353690] via-[#353690] to-[#0cf] -z-10"></div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { Loader2 } from 'lucide-vue-next'

const { locale } = useI18n()
const authStore = useAuthStore()
const router = useRouter()

definePageMeta({
  layout: false // Using custom layout for full-screen gradient
})

const credentials = ref({
  email: '',
  password: ''
})

const handleLogin = async () => {
  try {
    await authStore.login(credentials.value)
    router.push('/')
  } catch (error) {
    console.error('Login error:', error)
  }
}
</script>

<style scoped>
.section-intro {
  background: linear-gradient(60deg, #353690 0, #00ccff 100%);
}

.font-moul {
  font-family: "SourceSans3", "Moul", sans-serif !important;
}

.font-hanuman {
  font-family: "SourceSans3", "Hanuman", sans-serif !important;
}
</style>
