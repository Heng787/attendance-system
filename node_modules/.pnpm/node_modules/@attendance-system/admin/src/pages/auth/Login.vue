<template>
  <div class="min-h-screen flex items-center justify-center bg-dark-900 relative overflow-hidden">
    <!-- Animated background glowing orbs -->
    <div class="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-primary-600/20 blur-[120px] animate-pulse"></div>
    <div class="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-purple-600/20 blur-[120px] animate-pulse" style="animation-delay: 2s;"></div>

    <div class="w-full max-w-md p-8 glass-card relative z-10 mx-4">
      <div class="text-center mb-10">
        <div class="w-16 h-16 mx-auto bg-gradient-to-tr from-primary-600 to-purple-500 rounded-2xl flex items-center justify-center shadow-lg shadow-primary-500/30 mb-6 transform hover:rotate-12 transition-transform">
          <svg class="w-8 h-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
        <h2 class="text-3xl font-bold bg-gradient-to-r from-gray-100 to-gray-400 bg-clip-text text-transparent">ClockPoint</h2>
        <p class="text-gray-400 mt-2 font-medium">Workforce Management Admin</p>
      </div>

      <form @submit.prevent="handleLogin" class="space-y-6">
        <div v-if="errorMsg" class="p-4 bg-red-500/10 border border-red-500/50 rounded-lg flex items-center gap-3 text-red-400 text-sm">
          <svg class="w-5 h-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          {{ errorMsg }}
        </div>

        <div>
          <label class="block text-sm font-medium text-gray-300 mb-2">Email Address</label>
          <input 
            v-model="email" 
            type="email" 
            required 
            class="w-full glass-input"
            placeholder="admin@company.com"
          />
        </div>

        <div>
          <label class="block text-sm font-medium text-gray-300 mb-2">Password</label>
          <input 
            v-model="password" 
            type="password" 
            required 
            class="w-full glass-input"
            placeholder="••••••••"
          />
        </div>

        <button 
          type="submit" 
          :disabled="authStore.loading"
          class="w-full btn-primary flex items-center justify-center gap-2"
        >
          <svg v-if="authStore.loading" class="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
          <span v-else>Sign In</span>
        </button>
      </form>
      
      <div class="mt-8 text-center text-xs text-gray-500">
        &copy; {{ new Date().getFullYear() }} ClockPoint Systems. All rights reserved.
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '../../stores/auth';

const email = ref('admin@company.com');
const password = ref('Admin@1234');
const errorMsg = ref('');

const router = useRouter();
const authStore = useAuthStore();

const handleLogin = async () => {
  errorMsg.value = '';
  const success = await authStore.login(email.value, password.value);
  if (success) {
    router.push('/');
  } else {
    errorMsg.value = authStore.error || 'Invalid credentials';
  }
};
</script>