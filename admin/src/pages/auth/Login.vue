<template>
  <div
    class="min-h-screen flex items-center justify-center bg-dark-900 relative overflow-hidden select-none"
  >
    <!-- Animated background glowing orbs -->
    <div
      class="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-primary-600/20 blur-[120px] animate-pulse"
    ></div>
    <div
      class="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-purple-600/20 blur-[120px] animate-pulse"
      style="animation-delay: 2s"
    ></div>

    <div
      class="w-full max-w-md p-8 glass-card relative z-10 mx-4 shadow-2xl border border-gray-700/30"
    >
      <div class="text-center mb-10">
        <div
          class="w-16 h-16 mx-auto bg-gradient-to-tr from-primary-600 to-purple-500 rounded-2xl flex items-center justify-center shadow-lg shadow-primary-500/30 mb-6 transform hover:rotate-12 transition-transform"
        >
          <svg
            class="w-8 h-8 text-white"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
        </div>
        <h2
          class="text-3xl font-bold bg-gradient-to-r from-gray-100 to-gray-400 bg-clip-text text-transparent"
        >
          ClockPoint
        </h2>
        <p class="text-gray-400 mt-2 font-medium text-sm">
          Secure Management Portal
        </p>
      </div>

      <form @submit.prevent="handleLogin" class="space-y-6" autocomplete="off">
        <!-- SECURITY CAPABILITY: Antispam Bot Honeypot Field (Hidden from view) -->
        <div class="hidden" aria-hidden="true">
          <input
            v-model="honeypot"
            type="text"
            name="security_honeypot_verification"
            tabindex="-1"
            autocomplete="off"
          />
        </div>

        <!-- Feedback Alert Panel -->
        <div
          v-if="errorMsg"
          class="p-4 bg-red-500/10 border border-red-500/30 rounded-lg flex items-center gap-3 text-red-400 text-xs font-semibold tracking-wide animate-shake"
        >
          <svg
            class="w-5 h-5 shrink-0"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
          <span>{{ errorMsg }}</span>
        </div>

        <!-- Email Field -->
        <div>
          <label
            class="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2"
            >System Credentials</label
          >
          <input
            v-model.trim="email"
            type="email"
            required
            maxlength="254"
            class="w-full glass-input font-medium placeholder-gray-600 focus:ring-1 focus:ring-indigo-500"
            placeholder="admin@company.com"
            :disabled="authStore.loading || clientLockoutActive"
          />
        </div>

        <!-- Password Field -->
        <div>
          <div class="flex justify-between items-center mb-2">
            <label
              class="block text-xs font-bold text-gray-400 uppercase tracking-wider"
              >Secret Key</label
            >
          </div>

          <div class="relative">
            <input
              v-model="password"
              :type="showPassword ? 'text' : 'password'"
              required
              maxlength="128"
              class="w-full glass-input font-mono placeholder-gray-600 pr-10 focus:ring-1 focus:ring-indigo-500"
              placeholder="••••••••"
              :disabled="authStore.loading || clientLockoutActive"
            />

            <!-- SECURITY CAPABILITY: Anti Shoulder-Surfing Toggle Eye -->
            <button
              type="button"
              @click="showPassword = !showPassword"
              class="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300 transition-colors"
              tabindex="-1"
            >
              <span
                v-if="showPassword"
                class="text-xs font-mono font-bold select-none"
                >HIDE</span
              >
              <span v-else class="text-xs font-mono font-bold select-none"
                >SHOW</span
              >
            </button>
          </div>
        </div>

        <!-- Submission Gate -->
        <button
          type="submit"
          :disabled="
            authStore.loading || clientLockoutActive || !isInputSensible
          "
          class="w-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-900/60 text-white font-semibold py-2.5 rounded-lg transition-all shadow-md text-sm flex items-center justify-center gap-2"
        >
          <svg
            v-if="authStore.loading"
            class="animate-spin h-5 w-5 text-white"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
          >
            <circle
              class="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              stroke-width="4"
            ></circle>
            <path
              class="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            ></path>
          </svg>
          <span v-else>{{
            clientLockoutActive ? "Throttled Gateway" : "Authorize Session"
          }}</span>
        </button>
      </form>

      <div
        class="mt-8 text-center text-[10px] tracking-widest text-gray-600 uppercase font-bold"
      >
        &copy; {{ new Date().getFullYear() }} ClockPoint Node Cryptographic
        Access Gate.
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from "vue";
import { useRouter } from "vue-router";
import { useAuthStore } from "../../stores/auth";

// CRITICAL HARDENING: Empty defaults to protect JavaScript application source builds
const email = ref("");
const password = ref("");
const honeypot = ref("");
const errorMsg = ref("");
const showPassword = ref(false);

// Local anti-spam parameters
const failedAttempts = ref(0);
const clientLockoutActive = ref(false);

const router = useRouter();
const authStore = useAuthStore();

// Sanity Inspector: Checks basic layout reason before network dispatch
const isInputSensible = computed(() => {
  return email.value.length >= 5 && password.value.length >= 6;
});

const handleLogin = async () => {
  errorMsg.value = "";

  // SECURITY CAPABILITY: Honeypot Trigger Isolation Rule
  if (honeypot.value) {
    // Silently confuse bot infrastructure without making server roundtrips
    errorMsg.value = "Security verification signature malfunction.";
    password.value = "";
    return;
  }

  // Client Throttling Safety check
  if (failedAttempts.value >= 5) {
    clientLockoutActive.value = true;
    errorMsg.value = "Too many attempts. Portal gateway throttled.";
    setTimeout(() => {
      failedAttempts.value = 0;
      clientLockoutActive.value = false;
      errorMsg.value = "";
    }, 15000); // 15 seconds lockout window penalty
    return;
  }

  try {
    const success = await authStore.login(email.value, password.value);
    if (success) {
      // Complete secure handover route transition
      router.push("/");
    } else {
      failedAttempts.value++;
      errorMsg.value = authStore.error || "Authentication challenge rejected.";
    }
  } catch (err) {
    console.error("Critical identity provider network exception:", err);
    errorMsg.value = "Secure routing channel disrupted.";
  } finally {
    // SECURITY CAPABILITY: Scrub memory reactive elements post validation run
    password.value = "";
  }
};
</script>

<style scoped>
.glass-input {
  background-color: rgba(17, 24, 39, 0.6);
  border: 1px solid rgba(75, 85, 99, 0.3);
  border-radius: 0.5rem;
  padding: 0.625rem 0.875rem;
  color: #f3f4f6;
  font-size: 0.875rem;
  transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
}
.glass-input:focus {
  background-color: rgba(17, 24, 39, 0.8);
  outline: none;
}
.animate-shake {
  animation: shake 0.4s cubic-bezier(0.36, 0.07, 0.19, 0.97) both;
}
@keyframes shake {
  10%,
  90% {
    transform: translate3d(-1px, 0, 0);
  }
  20%,
  80% {
    transform: translate3d(2px, 0, 0);
  }
  30%,
  50%,
  70% {
    transform: translate3d(-4px, 0, 0);
  }
  40%,
  60% {
    transform: translate3d(4px, 0, 0);
  }
}
</style>
