<script setup>
import { onMounted, computed, ref } from "vue";
import { useAttendanceStore } from "../../stores/attendance";
import DataTable from "../../components/DataTable.vue";
import StatusBadge from "../../components/StatusBadge.vue";

const attendanceStore = useAttendanceStore();

// Core Tracking States for UI responsiveness
const processingIds = ref(new Set());
const isProcessingBulk = ref(false);

const loadData = async (page = 1) => {
  await attendanceStore.fetchOvertime({ page });
};

const changePage = (p) => loadData(p);

// Human Utility: Transform raw numbers like 145 minutes into clean readable units like "2h 25m"
const formatMinutesToHours = (minutes) => {
  if (!minutes || isNaN(minutes)) return "0m";
  const hrs = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return hrs > 0 ? `${hrs}h ${mins}m` : `${mins}m`;
};

// Metric Metrics Analytics
const pendingItems = computed(() => {
  return (
    attendanceStore.overtime?.filter((item) => item.status === "PENDING") || []
  );
});

const pendingCount = computed(() => pendingItems.value.length);

const totalPendingMinutes = computed(() => {
  return pendingItems.value.reduce(
    (sum, current) => sum + (current.overtimeMinutes || 0),
    0,
  );
});

const averagePendingMinutes = computed(() => {
  if (pendingCount.value === 0) return 0;
  return Math.round(totalPendingMinutes.value / pendingCount.value);
});

// Streamlined Individual Actions handler with Loading Context isolation
const handleAction = async (actionType, id) => {
  if (processingIds.value.has(id)) return;
  processingIds.value.add(id);

  try {
    if (actionType === "approve") {
      await attendanceStore.approveOvertime(id);
    } else {
      await attendanceStore.rejectOvertime(id);
    }
    await loadData(attendanceStore.pagination?.page || 1);
  } catch (error) {
    console.error(`Operation ${actionType} failed for object ${id}:`, error);
  } finally {
    processingIds.value.delete(id);
  }
};

// Productivity Multiplier: Loop processing or Batch-call action directly if supported by store backend
const approveAllPending = async () => {
  if (pendingItems.value.length === 0) return;

  const confirmAction = confirm(
    `Are you sure you want to mass approve all ${pendingCount.value} pending overtime requests?`,
  );
  if (!confirmAction) return;

  isProcessingBulk.value = true;
  try {
    if (attendanceStore.approveAllPendingOvertime) {
      // Backend optimizes this route
      await attendanceStore.approveAllPendingOvertime();
    } else {
      // Clean fallback automation strategy loop if store doesn't have bulk API yet
      const operations = pendingItems.value.map((item) =>
        attendanceStore.approveOvertime(item._id),
      );
      await Promise.all(operations);
    }
    await loadData(1);
  } catch (error) {
    console.error("Bulk approval pipeline failed:", error);
  } finally {
    isProcessingBulk.value = false;
  }
};

onMounted(() => {
  loadData();
});
</script>
<template>
  <div>
    <div
      class="mb-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4"
    >
      <div>
        <h2 class="text-2xl font-bold text-gray-100">Overtime Requests</h2>
        <p class="text-gray-400 text-sm mt-1">
          Review and manage automatically detected employee overtime hours
        </p>
      </div>

      <button
        v-if="pendingCount > 0"
        @click="approveAllPending"
        :disabled="isProcessingBulk"
        class="w-full sm:w-auto bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-800 text-white font-medium px-4 py-2 rounded-lg transition-colors shadow-sm flex items-center justify-center gap-2 text-sm"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          class="h-4 w-4"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M5 13l4 4L19 7"
          />
        </svg>
        {{
          isProcessingBulk
            ? "Approving All..."
            : `Approve All Pending (${pendingCount})`
        }}
      </button>
    </div>

    <div class="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
      <div class="bg-gray-800 border border-gray-700 p-4 rounded-xl">
        <p class="text-xs font-medium text-gray-400 uppercase tracking-wider">
          Pending Requests
        </p>
        <p class="text-2xl font-bold mt-1 text-amber-400">
          {{ pendingCount }} entries
        </p>
      </div>
      <div class="bg-gray-800 border border-gray-700 p-4 rounded-xl">
        <p class="text-xs font-medium text-gray-400 uppercase tracking-wider">
          Total Volume Pending
        </p>
        <p class="text-2xl font-bold mt-1 text-indigo-400">
          {{ formatMinutesToHours(totalPendingMinutes) }}
        </p>
      </div>
      <div class="bg-gray-800 border border-gray-700 p-4 rounded-xl">
        <p class="text-xs font-medium text-gray-400 uppercase tracking-wider">
          Avg. Time / Request
        </p>
        <p class="text-2xl font-bold mt-1 text-gray-200">
          {{ averagePendingMinutes }} min
        </p>
      </div>
    </div>

    <DataTable
      title="Overtime Review Pipeline"
      :columns="[
        { key: 'createdAt', label: 'Requested Date' },
        { key: 'employeeId.name', label: 'Employee' },
        { key: 'attendanceLogId.checkOut.time', label: 'Check Out Time' },
        { key: 'overtimeMinutes', label: 'OT Duration' },
        { key: 'status', label: 'Status' },
        { key: 'actions', label: 'Actions' },
      ]"
      :data="attendanceStore.overtime"
      :loading="attendanceStore.loading"
      :pagination="attendanceStore.pagination"
      @page-change="changePage"
    >
      <template #cell(createdAt)="{ value }">
        <span class="text-gray-300 font-medium">
          {{
            new Date(value).toLocaleDateString([], {
              month: "short",
              day: "numeric",
              year: "numeric",
            })
          }}
        </span>
      </template>

      <template #cell(attendanceLogId.checkOut.time)="{ value }">
        <span
          class="font-mono text-gray-400 bg-gray-900/40 px-2 py-1 rounded text-xs"
        >
          {{
            value
              ? new Date(value).toLocaleTimeString([], {
                  hour: "2-digit",
                  minute: "2-digit",
                })
              : "-"
          }}
        </span>
      </template>

      <template #cell(overtimeMinutes)="{ value }">
        <div class="flex flex-col">
          <span class="font-bold text-gray-100">{{
            formatMinutesToHours(value)
          }}</span>
          <span
            v-if="value >= 120"
            class="text-[10px] text-amber-400 font-medium mt-0.5"
            >⚠️ High duration</span
          >
        </div>
      </template>

      <template #cell(status)="{ value }">
        <StatusBadge :status="value" />
      </template>

      <template #cell(actions)="{ item }">
        <div v-if="item.status === 'PENDING'" class="flex gap-2">
          <button
            @click="handleAction('approve', item._id)"
            :disabled="processingIds.has(item._id)"
            class="text-emerald-400 hover:text-emerald-300 px-3 py-1 bg-emerald-500/10 hover:bg-emerald-500/20 rounded transition-colors text-xs font-medium flex items-center gap-1 disabled:opacity-50"
          >
            <span>{{ processingIds.has(item._id) ? "..." : "Approve" }}</span>
          </button>

          <button
            @click="handleAction('reject', item._id)"
            :disabled="processingIds.has(item._id)"
            class="text-red-400 hover:text-red-300 px-3 py-1 bg-red-500/10 hover:bg-red-500/20 rounded transition-colors text-xs font-medium flex items-center gap-1 disabled:opacity-50"
          >
            <span>Reject</span>
          </button>
        </div>
        <span
          v-else
          class="text-gray-500 text-xs italic flex items-center gap-1"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            class="h-3 w-3 text-gray-500"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M5 13l4 4L19 7"
            />
          </svg>
          Reviewed
        </span>
      </template>
    </DataTable>
  </div>
</template>
