<script setup>
import { ref, computed } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useAuthStore } from "../stores/auth";
import Sidebar from "../components/Sidebar.vue";

const route = useRoute();
const router = useRouter();
const authStore = useAuthStore();

const isSidebarOpen = ref(true);

const toggleSidebar = () => {
  isSidebarOpen.value = !isSidebarOpen.value;
};

const currentRouteName = computed(() => route.name || "Dashboard");
const user = computed(() => authStore.user);
const userInitials = computed(() => {
  if (!user.value?.name) return "A";
  return user.value.name.substring(0, 2).toUpperCase();
});

const logout = async () => {
  await authStore.logout();
  router.push("/login");
};
</script>
<template>
  <div class="min-h-screen bg-dark-900 flex text-gray-100">
    <!-- Sidebar -->
    <Sidebar :isOpen="isSidebarOpen" @toggle="toggleSidebar" />

    <!-- Main Content wrapper -->
    <div
      class="flex-1 flex flex-col min-w-0 transition-all duration-300"
      :class="isSidebarOpen ? 'md:ml-64' : 'ml-0'"
    >
      <!-- Top header (Glassmorphism) -->
      <header
        class="h-16 glass sticky top-0 z-40 flex items-center justify-between px-6"
      >
        <div class="flex items-center gap-4">
          <button
            @click="toggleSidebar"
            class="p-2 rounded-lg hover:bg-gray-800 transition-colors focus:outline-none"
          >
            <svg
              class="w-6 h-6 text-gray-300"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M4 6h16M4 12h16M4 18h16"
              />
            </svg>
          </button>
          <h1
            class="text-xl font-semibold bg-gradient-to-r from-primary-400 to-primary-600 bg-clip-text text-transparent"
          >
            {{ currentRouteName }}
          </h1>
        </div>

        <div class="flex items-center gap-6">
          <div class="flex items-center gap-3">
            <div
              class="w-9 h-9 rounded-full bg-gradient-to-br from-primary-500 to-purple-600 flex items-center justify-center shadow-lg shadow-primary-500/30"
            >
              <span class="text-sm font-bold">{{ userInitials }}</span>
            </div>
            <div class="hidden md:block text-sm">
              <p class="font-medium text-gray-200">{{ user?.name }}</p>
              <p class="text-xs text-primary-400">{{ user?.role }}</p>
            </div>
          </div>
          <button
            @click="logout"
            class="text-gray-400 hover:text-red-400 transition-colors"
            title="Logout"
          >
            <svg
              class="w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
              />
            </svg>
          </button>
        </div>
      </header>

      <!-- Main scrollable content -->
      <main class="flex-1 overflow-x-hidden p-6 relative">
        <router-view v-slot="{ Component }">
          <transition name="fade" mode="out-in">
            <component :is="Component" />
          </transition>
        </router-view>
      </main>
    </div>
  </div>
</template>
