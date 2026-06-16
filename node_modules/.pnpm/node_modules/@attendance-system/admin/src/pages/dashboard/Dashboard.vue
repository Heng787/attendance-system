<script setup>
import { ref, computed, onMounted } from "vue";
import { useReportsStore } from "../../stores/reports";
import { useAttendanceStore } from "../../stores/attendance";
import { useLeaveStore } from "../../stores/leave";
import StatCard from "../../components/StatCard.vue";
import DataTable from "../../components/DataTable.vue";
import StatusBadge from "../../components/StatusBadge.vue";

const reportsStore = useReportsStore();
const attendanceStore = useAttendanceStore();
const leaveStore = useLeaveStore();

const loading = ref(true);

// Action Metrics Filters
const pendingLeaveCount = computed(() => {
  return (leaveStore.requests || []).filter((r) => r.status === "PENDING")
    .length;
});

const pendingOTCount = computed(() => {
  return (attendanceStore.overtime || []).filter((o) => o.status === "PENDING")
    .length;
});

// Sorted Chronological Recent Event Queue
const recentLive = computed(() => {
  return [...(attendanceStore.live || [])]
    .sort((a, b) => new Date(b.checkIn?.time) - new Date(a.checkIn?.time))
    .slice(0, 5);
});

// Clean Humanized Relative Timestamp string computation generator
const getRelativeTimeStr = (timeString) => {
  if (!timeString) return "-";
  const deltaMs = Date.now() - new Date(timeString).getTime();
  const deltaMins = Math.floor(deltaMs / 60000);

  if (deltaMins < 1) return "Just now";
  if (deltaMins < 60) return `${deltaMins}m ago`;

  const deltaHours = Math.floor(deltaMins / 60);
  const remainingMins = deltaMins % 60;
  return `${deltaHours}h ${remainingMins}m ago`;
};

onMounted(async () => {
  loading.value = true;
  try {
    await Promise.all([
      reportsStore.fetchHeadcount(),
      attendanceStore.fetchLive(),
      attendanceStore.fetchOvertime({ status: "PENDING" }),
      leaveStore.fetchRequests({ status: "PENDING" }),
    ]);
  } catch (err) {
    console.error("Dashboard core reporting synchronization crash:", err);
  } finally {
    loading.value = false;
  }
});
</script>

<template>
  <div>
    <!-- Header Section with High-Productivity Quick Operations Panel -->
    <div
      class="mb-8 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4"
    >
      <div>
        <h2 class="text-3xl font-bold text-gray-100 tracking-tight">
          Dashboard Overview
        </h2>
        <p class="text-gray-400 mt-1">
          Real-time workforce intelligence, administrative actions, and
          compliance pipeline.
        </p>
      </div>

      <!-- Rapid Administrative Action Shortcuts -->
      <div class="flex flex-wrap gap-2">
        <router-link
          to="/leaves"
          class="px-3 py-1.5 bg-gray-800 hover:bg-gray-700 text-xs font-semibold text-gray-300 rounded-lg border border-gray-700/60 transition-all flex items-center gap-1.5"
        >
          📝 Review Leaves
        </router-link>
        <router-link
          to="/attendance/live"
          class="px-3 py-1.5 bg-gray-800 hover:bg-gray-700 text-xs font-semibold text-gray-300 rounded-lg border border-gray-700/60 transition-all flex items-center gap-1.5"
        >
          ⏱️ Active Shifts
        </router-link>
        <router-link
          to="/audit"
          class="px-3 py-1.5 bg-gray-800 hover:bg-gray-700 text-xs font-semibold text-gray-300 rounded-lg border border-gray-700/60 transition-all flex items-center gap-1.5"
        >
          🛡️ Security Logs
        </router-link>
      </div>
    </div>

    <!-- VISUAL SMOOTHNESS: Structured Skeleton Loader to eliminate sudden Layout Shifts -->
    <div v-if="loading" class="space-y-8 animate-pulse">
      <!-- Skeleton Stat Blocks -->
      <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
        <div
          v-for="i in 4"
          :key="i"
          class="h-28 bg-gray-800/60 rounded-xl border border-gray-700/40"
        ></div>
      </div>
      <!-- Skeleton Table Container -->
      <div
        class="h-80 bg-gray-800/40 rounded-xl border border-gray-700/40"
      ></div>
    </div>

    <template v-else>
      <!-- Stats Actionable Interactive Grid -->
      <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6 mb-8">
        <!-- Total Workforce Card -->
        <StatCard
          title="Total Employees"
          :value="reportsStore.headcount?.totalActive || 0"
          :trend="2.4"
          color="purple"
          class="hover:scale-[1.01] hover:border-purple-500/30 transition-transform cursor-pointer"
          @click="$router.push('/employees')"
        >
          <template #icon>
            <svg
              class="w-6 h-6 text-purple-400"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
              />
            </svg>
          </template>
        </StatCard>

        <!-- Live Operations Capacity Card -->
        <StatCard
          title="Live Check-ins"
          :value="attendanceStore.live.length"
          color="success"
          class="hover:scale-[1.01] hover:border-emerald-500/30 transition-transform cursor-pointer relative overflow-hidden"
          @click="$router.push('/attendance/live')"
        >
          <template #icon>
            <!-- Minor pulsating status signal indicator -->
            <span class="absolute top-3 right-3 flex h-2 w-2">
              <span
                class="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"
              ></span>
              <span
                class="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"
              ></span>
            </span>
            <svg
              class="w-6 h-6 text-emerald-400"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
          </template>
        </StatCard>

        <!-- Action Queue: Leave Approvals -->
        <StatCard
          title="Pending Leave Requests"
          :value="pendingLeaveCount"
          color="warning"
          class="hover:scale-[1.01] hover:border-amber-500/30 transition-transform cursor-pointer"
          :class="{
            'border-amber-500/40 bg-amber-500/[0.02]': pendingLeaveCount > 0,
          }"
          @click="$router.push('/leaves/pending')"
        >
          <template #icon>
            <svg
              class="w-6 h-6"
              :class="
                pendingLeaveCount > 0
                  ? 'text-amber-400 animate-pulse'
                  : 'text-gray-400'
              "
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
          </template>
        </StatCard>

        <!-- Action Queue: Overtime Verification Pipeline -->
        <StatCard
          title="Pending Overtime Logs"
          :value="pendingOTCount"
          color="danger"
          class="hover:scale-[1.01] hover:border-rose-500/30 transition-transform cursor-pointer"
          :class="{
            'border-rose-500/40 bg-rose-500/[0.02]': pendingOTCount > 0,
          }"
          @click="$router.push('/overtime')"
        >
          <template #icon>
            <svg
              class="w-6 h-6"
              :class="
                pendingOTCount > 0
                  ? 'text-rose-400 shake-animation'
                  : 'text-gray-400'
              "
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
          </template>
        </StatCard>
      </div>

      <!-- Live Pipeline Snapshot Tracker Layout -->
      <div
        class="mb-8 shadow-xl rounded-xl overflow-hidden border border-gray-700/60 bg-gray-800/20 backdrop-blur-md"
      >
        <DataTable
          title="Recent Operational Check-ins"
          :columns="[
            { key: 'employeeId.name', label: 'Employee Profile' },
            { key: 'employeeId.department.name', label: 'Assigned Department' },
            { key: 'checkIn.time', label: 'Clock-In Stamp' },
            { key: 'relativeTime', label: 'Elapsed Activity' },
            { key: 'status', label: 'Shift Standing' },
          ]"
          :data="recentLive"
        >
          <!-- Modern Avatar Group Tagging Grid -->
          <template #cell(employeeId.name)="{ item }">
            <div class="flex items-center gap-3 py-1 text-left">
              <div
                class="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500/20 to-indigo-600/10 text-indigo-400 flex items-center justify-center font-bold text-xs border border-indigo-500/20"
              >
                {{ item.employeeId?.name?.substring(0, 2).toUpperCase() }}
              </div>
              <div>
                <span class="font-semibold text-gray-200 block text-sm">{{
                  item.employeeId?.name || "Unknown Staff"
                }}</span>
                <span class="text-[10px] text-gray-500 font-mono"
                  >ID: {{ item._id?.slice(-6) }}</span
                >
              </div>
            </div>
          </template>

          <template #cell(employeeId.department.name)="{ value }">
            <span
              class="text-xs font-medium text-gray-400 uppercase tracking-wider bg-gray-900/50 px-2.5 py-1 rounded border border-gray-700/40"
            >
              {{ value || "General Operations" }}
            </span>
          </template>

          <template #cell(checkIn.time)="{ value }">
            <span
              v-if="value"
              class="font-mono text-sm font-semibold text-gray-300"
            >
              {{
                new Date(value).toLocaleTimeString([], {
                  hour: "2-digit",
                  minute: "2-digit",
                })
              }}
            </span>
            <span v-else class="text-gray-600 font-mono">-</span>
          </template>

          <!-- Productivity Addition: Live Elapsed Activity Time Relative Formatting -->
          <template #cell(relativeTime)="{ item }">
            <span class="text-xs text-gray-400 font-medium">
              {{ getRelativeTimeStr(item.checkIn?.time) }}
            </span>
          </template>

          <!-- Status Grid Badge Matrix -->
          <template #cell(status)="{ value }">
            <div class="flex items-center gap-2">
              <span
                class="w-1.5 h-1.5 rounded-full"
                :class="
                  value === 'LATE'
                    ? 'bg-amber-400 animate-pulse'
                    : 'bg-emerald-400'
                "
              ></span>
              <StatusBadge :status="value" />
            </div>
          </template>
        </DataTable>
      </div>
    </template>
  </div>
</template>
<style scoped>
.shake-animation {
  animation: subtleShake 4s ease-in-out infinite;
}

@keyframes subtleShake {
  0%,
  100% {
    transform: rotate(0deg);
  }
  2%,
  6% {
    transform: rotate(-4deg);
  }
  4%,
  8% {
    transform: rotate(4deg);
  }
  10% {
    transform: rotate(0deg);
  }
}
</style>
