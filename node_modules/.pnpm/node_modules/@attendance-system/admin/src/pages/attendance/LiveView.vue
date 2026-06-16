<script setup>
import { onMounted, onUnmounted, reactive, computed, ref } from "vue";
import { useAttendanceStore } from "../../stores/attendance";
import StatusBadge from "../../components/StatusBadge.vue";

const attendanceStore = useAttendanceStore();
let intervalId = null;

// Track current system runtime clock locally for real-time reactive elapsed time calculations
const currentTimestamp = ref(Date.now());

const filters = reactive({
  search: "",
  department: "",
});

const loadData = async () => {
  await attendanceStore.fetchLive();
  currentTimestamp.value = Date.now();
};

onMounted(() => {
  loadData();
  // Auto-refresh data and shift counters on a regular beat cycle
  intervalId = setInterval(() => {
    loadData();
  }, 30000); // 30 seconds interval for sharper accuracy
});

onUnmounted(() => {
  if (intervalId) clearInterval(intervalId);
});

// Admin Interventions
const forceCheckOut = async (id, name) => {
  const confirmAction = confirm(
    `Are you sure you want to manually checkout ${name}? This entry will be shifted to historical logs.`,
  );
  if (!confirmAction) return;

  if (attendanceStore.forceCheckoutEmployee) {
    await attendanceStore.forceCheckoutEmployee(id);
    await loadData();
  } else {
    // Local visual array eviction filter mock fallback strategy
    attendanceStore.live = attendanceStore.live.filter(
      (item) => item._id !== id,
    );
  }
};

// Computational Durations Engine
const getLiveDuration = (checkInTime) => {
  if (!checkInTime) return "0h 0m";
  const diffMs = currentTimestamp.value - new Date(checkInTime).getTime();
  if (diffMs < 0) return "0h 0m";

  const diffMins = Math.floor(diffMs / 60000);
  const hrs = Math.floor(diffMins / 60);
  const mins = diffMins % 60;
  return `${hrs}h ${mins}m`;
};

// Dynamic visual ring context matching shift health status rules
const getDurationRingColor = (checkInTime) => {
  if (!checkInTime) return "border-gray-700";
  const diffMs = currentTimestamp.value - new Date(checkInTime).getTime();
  const diffHours = diffMs / (1000 * 60 * 60);

  if (diffHours >= 8.5) return "border-red-500"; // Overtime Alert
  if (diffHours >= 7.5) return "border-amber-500"; // Approaching end of standard shift
  return "border-indigo-500/50"; // standard working state
};

// Filter Pipelines & Analytical Computations
const filteredAttendance = computed(() => {
  return (attendanceStore.live || []).filter((item) => {
    const matchesSearch =
      !filters.search ||
      item.employeeId?.name
        ?.toLowerCase()
        .includes(filters.search.toLowerCase());
    const matchesDept =
      !filters.department ||
      item.employeeId?.department?.name === filters.department;
    return matchesSearch && matchesDept;
  });
});

const availableDepartments = computed(() => {
  const depts = (attendanceStore.live || [])
    .map((item) => item.employeeId?.department?.name)
    .filter(Boolean);
  return [...new Set(depts)];
});

const totalActiveCount = computed(() => (attendanceStore.live || []).length);

const lateArrivalCount = computed(() => {
  return (attendanceStore.live || []).filter((item) => item.status === "LATE")
    .length;
});

const approachingOvertimeCount = computed(() => {
  return (attendanceStore.live || []).filter((item) => {
    if (!item.checkIn?.time) return false;
    const hrs =
      (currentTimestamp.value - new Date(item.checkIn.time).getTime()) /
      (1000 * 60 * 60);
    return hrs >= 8;
  }).length;
});
</script>
<template>
  <div>
    <!-- Header Section -->
    <div
      class="mb-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
    >
      <div>
        <h2 class="text-2xl font-bold text-gray-100">
          Live Attendance Dashboard
        </h2>
        <p class="text-gray-400 text-sm mt-1">
          Real-time shift tracking, active durations, and operational capacity
        </p>
      </div>

      <div class="flex items-center gap-2 w-full sm:w-auto">
        <!-- Manual Overwrite Refresh -->
        <button
          @click="loadData"
          :disabled="attendanceStore.loading"
          class="w-full sm:w-auto px-4 py-2 bg-gray-850 hover:bg-gray-800 text-gray-200 border border-gray-700 rounded-lg text-sm font-medium flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
        >
          <svg
            class="w-4 h-4"
            :class="{ 'animate-spin': attendanceStore.loading }"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
            />
          </svg>
          Refresh Now
        </button>
      </div>
    </div>

    <!-- Capacity & Shift Health KPI Overview -->
    <div class="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
      <div class="bg-gray-800 border border-gray-700 p-4 rounded-xl">
        <p class="text-xs font-semibold text-gray-400 uppercase tracking-wider">
          Active Force on Floor
        </p>
        <p class="text-2xl font-bold mt-1 text-emerald-400">
          {{ totalActiveCount }} Employees
        </p>
      </div>
      <div class="bg-gray-800 border border-gray-700 p-4 rounded-xl">
        <p class="text-xs font-semibold text-gray-400 uppercase tracking-wider">
          Late Arrivals Checked In
        </p>
        <p
          class="text-2xl font-bold mt-1"
          :class="lateArrivalCount > 0 ? 'text-amber-400' : 'text-gray-400'"
        >
          {{ lateArrivalCount }} Entries
        </p>
      </div>
      <div class="bg-gray-800 border border-gray-700 p-4 rounded-xl">
        <p class="text-xs font-semibold text-gray-400 uppercase tracking-wider">
          Approaching Overtime (>8h)
        </p>
        <p
          class="text-2xl font-bold mt-1"
          :class="
            approachingOvertimeCount > 0 ? 'text-red-400' : 'text-gray-400'
          "
        >
          {{ approachingOvertimeCount }} Alerts
        </p>
      </div>
    </div>

    <!-- Active Management Toolbar Filters -->
    <div
      class="bg-gray-800 border border-gray-700 rounded-xl p-4 mb-6 flex flex-col md:flex-row gap-4"
    >
      <div class="flex-1">
        <input
          v-model="filters.search"
          type="text"
          placeholder="Search by employee name..."
          class="w-full bg-gray-900 border border-gray-700 rounded-lg px-3 py-2 text-sm text-gray-100 focus:outline-none focus:border-indigo-500"
        />
      </div>
      <div class="w-full md:w-64">
        <select
          v-model="filters.department"
          class="w-full bg-gray-900 border border-gray-700 rounded-lg px-3 py-2 text-sm text-gray-100 focus:outline-none focus:border-indigo-500"
        >
          <option value="">All Departments</option>
          <option
            v-for="dept in availableDepartments"
            :key="dept"
            :value="dept"
          >
            {{ dept }}
          </option>
        </select>
      </div>
    </div>

    <!-- Loading Spinner Overlay -->
    <div
      v-if="attendanceStore.loading && attendanceStore.live.length === 0"
      class="flex justify-center py-20"
    >
      <div
        class="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-500"
      ></div>
    </div>

    <!-- Empty State -->
    <div
      v-else-if="filteredAttendance.length === 0"
      class="bg-gray-800 border border-gray-700 text-center py-16 rounded-xl"
    >
      <div
        class="w-16 h-16 mx-auto bg-gray-900/50 rounded-full flex items-center justify-center mb-4"
      >
        <svg
          class="w-8 h-8 text-gray-600"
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
      </div>
      <h3 class="text-lg font-medium text-gray-300">No active matches found</h3>
      <p class="text-gray-500 mt-1 max-w-sm mx-auto text-sm">
        Either no one is currently clocked in, or your active search criteria
        did not match working staff records.
      </p>
    </div>

    <!-- Staff Grid Pipeline -->
    <div
      v-else
      class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
    >
      <div
        v-for="log in filteredAttendance"
        :key="log._id"
        class="bg-gray-800 border border-gray-700 rounded-xl p-5 flex flex-col justify-between group hover:border-gray-600 transition-all shadow-md relative overflow-hidden"
      >
        <!-- Top Metadata Header -->
        <div>
          <div class="flex items-start justify-between mb-4">
            <!-- Dynamic Ring Color changing depending on Shift Length Status -->
            <div class="relative w-14 h-14">
              <div
                class="absolute inset-0 rounded-full border-4"
                :class="getDurationRingColor(log.checkIn?.time)"
              ></div>
              <div
                class="absolute inset-1 rounded-full bg-gray-900 flex items-center justify-center text-md font-bold text-gray-200"
              >
                {{ log.employeeId?.name?.substring(0, 2).toUpperCase() }}
              </div>
              <div
                class="absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full bg-emerald-500 border-2 border-gray-800 shadow-sm"
              ></div>
            </div>

            <!-- Calculated Active Hours Badge -->
            <div class="text-right">
              <span
                class="text-xs font-mono font-bold bg-gray-900 px-2 py-1 rounded text-indigo-400 block border border-gray-700/50"
              >
                ⏱️ {{ getLiveDuration(log.checkIn?.time) }}
              </span>
            </div>
          </div>

          <h3
            class="font-bold text-gray-100 group-hover:text-indigo-400 transition-colors line-clamp-1 text-left"
          >
            {{ log.employeeId?.name }}
          </h3>
          <p
            class="text-xs text-gray-400 mt-0.5 mb-4 text-left font-medium tracking-wide uppercase"
          >
            {{ log.employeeId?.department?.name || "Unassigned" }}
          </p>

          <!-- Punch Information Data Matrix -->
          <div
            class="w-full bg-gray-900/60 rounded-lg p-3 border border-gray-700/50 space-y-2 mb-4"
          >
            <div class="flex justify-between items-center text-xs">
              <span class="text-gray-500">In Time</span>
              <span class="font-medium text-gray-300 font-mono">
                {{
                  new Date(log.checkIn?.time).toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  })
                }}
              </span>
            </div>
            <div class="flex justify-between items-center text-xs">
              <span class="text-gray-500">Status Type</span>
              <StatusBadge :status="log.status" />
            </div>
          </div>
        </div>

        <!-- Fast Administrative Interventions -->
        <div class="pt-2 border-t border-gray-700/60">
          <button
            @click="forceCheckOut(log._id, log.employeeId?.name)"
            class="w-full text-center text-xs font-semibold text-gray-400 hover:text-red-400 hover:bg-red-500/10 py-1.5 rounded transition-all tracking-wide border border-transparent hover:border-red-500/20"
          >
            Force Sign-Out
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.bg-gray-850 {
  background-color: #212936;
}
.animate-spin-slow {
  animation: spin 10s linear infinite;
}
@keyframes spin {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}
</style>
