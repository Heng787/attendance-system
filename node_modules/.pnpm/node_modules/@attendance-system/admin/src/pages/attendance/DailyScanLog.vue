<script setup>
import { onMounted, reactive } from "vue";
import { useAttendanceStore } from "../../stores/attendance";
import DataTable from "../../components/DataTable.vue";
import StatusBadge from "../../components/StatusBadge.vue";

const attendanceStore = useAttendanceStore();

// Core reactivity parameters payload for history manipulation tracking
const filters = reactive({
  search: "",
  date: "",
  status: "",
  exception: "",
});

let debounceTimeout = null;

const loadData = async (page = 1) => {
  await attendanceStore.fetchLogs({
    page,
    search: filters.search,
    date: filters.date,
    status: filters.status,
    exception: filters.exception,
  });
};

const changePage = (p) => loadData(p);

// Fire filters on user inputs safely with slight debounce delay spacing
const handleFilterChange = () => {
  clearTimeout(debounceTimeout);
  debounceTimeout = setTimeout(() => {
    loadData(1);
  }, 350);
};

// Math engine to convert raw punch-in timestamps to clean operational working lengths
const calculateShiftDuration = (start, end) => {
  if (!start || !end) return "";
  const diffMs = new Date(end).getTime() - new Date(start).getTime();
  if (diffMs <= 0) return "0h 0m";

  const totalMinutes = Math.floor(diffMs / 60000);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return `${hours}h ${minutes}m`;
};

// Spreadsheet reporting automation function block
const exportToCSV = () => {
  const data = attendanceStore.logs || [];
  if (data.length === 0) return;

  const headers = [
    "Date",
    "Employee",
    "Check In",
    "Check Out",
    "Hours Worked",
    "Status",
    "Geofence Violation",
  ];
  const rows = data.map((log) => [
    new Date(log.date).toLocaleDateString(),
    log.employeeId?.name || "",
    log.checkIn?.time ? new Date(log.checkIn.time).toLocaleTimeString() : "-",
    log.checkOut?.time ? new Date(log.checkOut.time).toLocaleTimeString() : "-",
    calculateShiftDuration(log.checkIn?.time, log.checkOut?.time),
    log.status || "",
    log.geofenceViolation ? "Out of Bounds" : "Compliant",
  ]);

  const csvContent =
    "data:text/csv;charset=utf-8," +
    [
      headers.join(","),
      ...rows.map((e) => e.map((val) => `"${val}"`).join(",")),
    ].join("\n");

  const encodedUri = encodeURI(csvContent);
  const link = document.createElement("a");
  link.setAttribute("href", encodedUri);
  link.setAttribute(
    "download",
    `Attendance_History_Export_${new Date().toISOString().slice(0, 10)}.csv`,
  );
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

onMounted(() => {
  loadData();
});
</script>
<template>
  <div>
    <!-- Header Section with Global Export Actions -->
    <div
      class="mb-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4"
    >
      <div>
        <h2 class="text-2xl font-bold text-gray-100">Daily Scan Logs</h2>
        <p class="text-gray-400 text-sm mt-1">
          Full history pipeline of workforce clock-ins, check-outs, and
          compliance tracking
        </p>
      </div>

      <!-- Productivity Asset: Direct Spreadsheet Export -->
      <button
        @click="exportToCSV"
        :disabled="attendanceStore.loading || !attendanceStore.logs?.length"
        class="w-full sm:w-auto bg-gray-800 hover:bg-gray-700 text-gray-200 border border-gray-700 rounded-lg px-4 py-2 text-sm font-medium transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          class="h-4 w-4 text-gray-400"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
          />
        </svg>
        Export CSV
      </button>
    </div>

    <!-- Productivity Filters Panel Deck -->
    <div
      class="bg-gray-800 border border-gray-700 rounded-xl p-4 mb-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
    >
      <!-- Search Employee Name -->
      <div>
        <label
          class="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1"
          >Search Employee</label
        >
        <input
          v-model="filters.search"
          @input="handleFilterChange"
          type="text"
          placeholder="Type employee name..."
          class="w-full bg-gray-900 border border-gray-700 rounded-lg px-3 py-2 text-sm text-gray-100 focus:outline-none focus:border-indigo-500"
        />
      </div>

      <!-- Specific Target Date Filter -->
      <div>
        <label
          class="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1"
          >Target Date</label
        >
        <input
          v-model="filters.date"
          @change="handleFilterChange"
          type="date"
          class="w-full bg-gray-900 border border-gray-700 rounded-lg px-3 py-2 text-sm text-gray-100 focus:outline-none focus:border-indigo-500 font-mono text-left"
        />
      </div>

      <!-- Status Subsets -->
      <div>
        <label
          class="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1"
          >Filter Attendance Status</label
        >
        <select
          v-model="filters.status"
          @change="handleFilterChange"
          class="w-full bg-gray-900 border border-gray-700 rounded-lg px-3 py-2 text-sm text-gray-100 focus:outline-none focus:border-indigo-500"
        >
          <option value="">All Statuses</option>
          <option value="PRESENT">On Time</option>
          <option value="LATE">Late</option>
          <option value="ABSENT">Absent</option>
        </select>
      </div>

      <!-- Exception Flag Filtering Strategy (Crucial for Quick Verification) -->
      <div>
        <label
          class="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1"
          >Compliance & Exceptions</label
        >
        <select
          v-model="filters.exception"
          @change="handleFilterChange"
          class="w-full bg-gray-900 border border-gray-700 rounded-lg px-3 py-2 text-sm text-gray-100 focus:outline-none focus:border-indigo-500"
        >
          <option value="">All Scan Records</option>
          <option value="geofence">Geofence Out of Bounds</option>
          <option value="missingCheckOut">Forgot to Check Out</option>
        </select>
      </div>
    </div>

    <!-- Enhanced High-Yield Data Table Component Layout -->
    <DataTable
      title="Attendance Trail Logs"
      :columns="[
        { key: 'date', label: 'Date' },
        { key: 'employeeId.name', label: 'Employee' },
        { key: 'checkIn.time', label: 'Check In' },
        { key: 'checkOut.time', label: 'Check Out' },
        { key: 'duration', label: 'Hours Worked' },
        { key: 'status', label: 'Status' },
        { key: 'geofenceViolation', label: 'Compliance Flags' },
      ]"
      :data="attendanceStore.logs"
      :loading="attendanceStore.loading"
      :pagination="attendanceStore.pagination"
      @page-change="changePage"
    >
      <!-- Date Representation -->
      <template #cell(date)="{ value }">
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

      <!-- Check In Time -->
      <template #cell(checkIn.time)="{ value }">
        <span
          v-if="value"
          class="text-emerald-400 font-mono text-sm font-semibold bg-emerald-500/5 px-2 py-0.5 rounded border border-emerald-500/10"
        >
          {{
            new Date(value).toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            })
          }}
        </span>
        <span v-else class="text-gray-600 font-mono text-xs italic"
          >No entry</span
        >
      </template>

      <!-- Check Out Time -->
      <template #cell(checkOut.time)="{ value }">
        <span
          v-if="value"
          class="text-blue-400 font-mono text-sm font-semibold bg-blue-500/5 px-2 py-0.5 rounded border border-blue-500/10"
        >
          {{
            new Date(value).toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            })
          }}
        </span>
        <span
          v-else
          class="text-gray-500 font-mono text-xs bg-gray-900 px-2 py-0.5 rounded border border-gray-700/60 flex items-center gap-1 w-max"
        >
          <span
            class="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse"
          ></span>
          Open Shift
        </span>
      </template>

      <!-- Calculations Added: Shift Length tracking computation slot -->
      <template #cell(duration)="{ item }">
        <span
          v-if="item.checkIn?.time && item.checkOut?.time"
          class="font-bold text-gray-200 text-sm"
        >
          {{ calculateShiftDuration(item.checkIn.time, item.checkOut.time) }}
        </span>
        <span v-else class="text-gray-600 text-xs">-</span>
      </template>

      <template #cell(status)="{ value }">
        <StatusBadge :status="value" />
      </template>

      <!-- Refined Compliance Flag Column Layout -->
      <template #cell(geofenceViolation)="{ value }">
        <span
          v-if="value"
          class="inline-flex items-center gap-1.5 text-xs font-medium text-red-400 bg-red-500/10 border border-red-500/20 px-2.5 py-1 rounded-md shadow-sm"
        >
          <svg
            class="w-3.5 h-3.5"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
            />
          </svg>
          Out of Bounds
        </span>
        <span
          v-else
          class="text-xs text-gray-500 font-medium flex items-center gap-1"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            class="h-3.5 w-3.5 text-emerald-500/70"
            viewBox="0 0 20 20"
            fill="currentColor"
          >
            <path
              fill-rule="evenodd"
              d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
              clip-rule="evenodd"
            />
          </svg>
          Compliant
        </span>
      </template>
    </DataTable>
  </div>
</template>
