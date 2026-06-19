<script setup>
import { useRoute } from "vue-router";
import { useAuthStore } from "../stores/auth";

defineProps({
  isOpen: { type: Boolean, default: true },
});

const route = useRoute();
const authStore = useAuthStore();

const icons = {
  dashboard:
    '<svg fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" /></svg>',
  employees:
    '<svg fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" /></svg>',
  live: '<svg fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5.121 17.804A13.937 13.937 0 0112 16c2.5 0 4.847.655 6.879 1.804M15 10a3 3 0 11-6 0 3 3 0 016 0zm6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>',
  logs: '<svg fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" /></svg>',
  leave:
    '<svg fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>',
  reports:
    '<svg fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>',
  geofence:
    '<svg fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"/></svg>',
  audit:
    '<svg fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>',
};

const menuItems = [
  { name: "Dashboard", path: "/", icon: icons.dashboard },
  { name: "Employees", path: "/employees", icon: icons.employees },
  { name: "Live Attendance", path: "/attendance/live", icon: icons.live },
  { name: "Attendance Logs", path: "/attendance/logs", icon: icons.logs },
  { name: "Overtime", path: "/attendance/overtime", icon: icons.logs },
  { name: "Leave Requests", path: "/leave/requests", icon: icons.leave },
  { name: "Leave Balances", path: "/leave/balances", icon: icons.leave },
  { name: "Reports", path: "/reports/punctuality", icon: icons.reports },
];

const systemItems = [
  { name: "Geofence Zones", path: "/settings/geofence", icon: icons.geofence },
  { name: "Audit Logs", path: "/settings/audit", icon: icons.audit },
  { name: "Settings", path: "/settings", icon: icons.gearfence },
];
</script>
<template>
  <aside
    class="fixed inset-y-0 left-0 z-50 w-64 glass border-r border-gray-800 transition-transform duration-300 md:translate-x-0 overflow-y-auto"
    :class="isOpen ? 'translate-x-0' : '-translate-x-full'"
  >
    <div class="h-16 flex items-center px-6 border-b border-gray-800/50">
      <div class="flex items-center gap-3">
        <div
          class="w-8 h-8 rounded bg-gradient-to-tr from-primary-600 to-primary-400 flex items-center justify-center shadow-lg shadow-primary-500/20"
        >
          <svg
            class="w-5 h-5 text-white"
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
        <span class="text-lg font-bold tracking-wide text-gray-100"
          >ClockPoint</span
        >
      </div>
    </div>

    <nav class="p-4 space-y-1">
      <template v-for="item in menuItems" :key="item.name">
        <router-link
          :to="item.path"
          class="flex items-center gap-3 px-4 py-3 text-sm font-medium rounded-xl transition-all duration-200 group"
          :class="[
            route.path === item.path
              ? 'bg-primary-500/10 text-primary-400'
              : 'text-gray-400 hover:bg-gray-800/50 hover:text-gray-200',
          ]"
        >
          <span
            v-html="item.icon"
            class="w-5 h-5"
            :class="
              route.path === item.path
                ? 'text-primary-500'
                : 'text-gray-500 group-hover:text-gray-400 transition-colors'
            "
          ></span>
          {{ item.name }}
        </router-link>
      </template>

      <!-- Settings Section -->
      <div v-if="authStore.isAdmin" class="pt-6 pb-2">
        <p
          class="px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider"
        >
          System
        </p>
      </div>

      <template v-for="item in systemItems" :key="item.name">
        <router-link
          v-if="authStore.isAdmin"
          :to="item.path"
          class="flex items-center gap-3 px-4 py-3 text-sm font-medium rounded-xl transition-all duration-200 group"
          :class="[
            route.path === item.path
              ? 'bg-primary-500/10 text-primary-400'
              : 'text-gray-400 hover:bg-gray-800/50 hover:text-gray-200',
          ]"
        >
          <span
            v-html="item.icon"
            class="w-5 h-5"
            :class="
              route.path === item.path
                ? 'text-primary-500'
                : 'text-gray-500 group-hover:text-gray-400 transition-colors'
            "
          ></span>
          {{ item.name }}
        </router-link>
      </template>
    </nav>
  </aside>
</template>
