<script setup>
import { onMounted, reactive, computed } from "vue";
import { useReportsStore } from "../../stores/reports";
import DataTable from "../../components/DataTable.vue";

const reportsStore = useReportsStore();

const filters = reactive({ from: "", to: "", search: "" });

const loadData = () => {
  const params = {};
  if (filters.from) params.from = filters.from;
  if (filters.to) params.to = filters.to;
  reportsStore.fetchOvertime(params);
};

onMounted(loadData);

const filteredData = computed(() => {
  const data = reportsStore.overtime || [];
  if (!filters.search) return data;
  return data.filter((r) =>
    r.employee?.name?.toLowerCase().includes(filters.search.toLowerCase()),
  );
});

const totalOTHours = computed(() => {
  const mins = (filteredData.value || []).reduce(
    (s, r) => s + (r.totalOTMinutes || 0),
    0,
  );
  return (mins / 60).toFixed(1);
});

const totalRequests = computed(() =>
  (filteredData.value || []).reduce((s, r) => s + (r.requestCount || 0), 0),
);

const avgOTHours = computed(() => {
  if (!filteredData.value.length) return "0.0";
  return (parseFloat(totalOTHours.value) / filteredData.value.length).toFixed(
    1,
  );
});

const exportCSV = () => {
  const headers = ["Employee", "Total OT Minutes", "OT Hours", "Requests"];
  const rows = filteredData.value.map((r) => [
    r.employee?.name || "",
    r.totalOTMinutes || 0,
    (r.totalOTHours || 0).toFixed(1),
    r.requestCount || 0,
  ]);
  const csv =
    "data:text/csv;charset=utf-8," +
    [headers, ...rows].map((r) => r.map((v) => `"${v}"`).join(",")).join("\n");
  const link = document.createElement("a");
  link.setAttribute("href", encodeURI(csv));
  link.setAttribute(
    "download",
    `Overtime_Report_${new Date().toISOString().slice(0, 10)}.csv`,
  );
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};
</script>
<template>
  <div>
    <!-- Header -->
    <div
      class="mb-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4"
    >
      <div>
        <h2 class="text-2xl font-bold text-gray-100">Overtime Report</h2>
        <p class="text-gray-400 text-sm mt-1">
          Approved overtime hours breakdown per employee
        </p>
      </div>
      <button
        @click="exportCSV"
        :disabled="!filteredData.length"
        class="flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-400 border border-emerald-500/30 transition-all disabled:opacity-40 disabled:pointer-events-none"
      >
        <svg
          class="w-4 h-4"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
          />
        </svg>
        Export CSV
      </button>
    </div>

    <!-- Stat Cards -->
    <div class="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
      <div class="bg-gray-800 border border-gray-700 rounded-xl p-4">
        <p class="text-xs font-semibold text-gray-400 uppercase tracking-wider">
          Total OT Hours
        </p>
        <p class="text-2xl font-bold text-amber-400 mt-1">
          {{ totalOTHours }}h
        </p>
      </div>
      <div class="bg-gray-800 border border-gray-700 rounded-xl p-4">
        <p class="text-xs font-semibold text-gray-400 uppercase tracking-wider">
          Approved Requests
        </p>
        <p class="text-2xl font-bold text-indigo-400 mt-1">
          {{ totalRequests }}
        </p>
      </div>
      <div class="bg-gray-800 border border-gray-700 rounded-xl p-4">
        <p class="text-xs font-semibold text-gray-400 uppercase tracking-wider">
          Avg OT / Employee
        </p>
        <p class="text-2xl font-bold text-gray-100 mt-1">{{ avgOTHours }}h</p>
      </div>
    </div>

    <!-- Filters -->
    <div
      class="bg-gray-800 border border-gray-700 rounded-xl p-4 mb-6 flex flex-col sm:flex-row gap-4"
    >
      <div class="flex-1">
        <label
          class="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1"
          >From Date</label
        >
        <input
          v-model="filters.from"
          type="date"
          class="w-full bg-gray-900 border border-gray-700 rounded-lg px-3 py-2 text-sm text-gray-100 focus:outline-none focus:border-indigo-500"
        />
      </div>
      <div class="flex-1">
        <label
          class="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1"
          >To Date</label
        >
        <input
          v-model="filters.to"
          type="date"
          class="w-full bg-gray-900 border border-gray-700 rounded-lg px-3 py-2 text-sm text-gray-100 focus:outline-none focus:border-indigo-500"
        />
      </div>
      <div class="flex-1">
        <label
          class="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1"
          >Search Employee</label
        >
        <input
          v-model="filters.search"
          type="text"
          placeholder="Filter by name..."
          class="w-full bg-gray-900 border border-gray-700 rounded-lg px-3 py-2 text-sm text-gray-100 focus:outline-none focus:border-indigo-500"
        />
      </div>
      <div class="flex items-end">
        <button
          @click="loadData"
          class="px-4 py-2 text-sm font-semibold rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white transition-all shadow-md"
        >
          Apply
        </button>
      </div>
    </div>

    <!-- Table -->
    <DataTable
      title="Overtime Summary"
      :columns="[
        { key: 'employee.name', label: 'Employee' },
        { key: 'totalOTMinutes', label: 'Total OT Minutes' },
        { key: 'totalOTHours', label: 'OT Hours' },
        { key: 'requestCount', label: 'Requests' },
      ]"
      :data="filteredData"
      :loading="reportsStore.loading"
    >
      <template #cell(employee.name)="{ item }">
        <div class="flex items-center gap-3">
          <div
            class="w-7 h-7 rounded-full bg-amber-500/10 text-amber-400 flex items-center justify-center text-xs font-bold border border-amber-500/20"
          >
            {{ item.employee?.name?.substring(0, 2).toUpperCase() }}
          </div>
          <span class="font-semibold text-gray-200 text-sm">{{
            item.employee?.name
          }}</span>
        </div>
      </template>

      <template #cell(totalOTMinutes)="{ value }">
        <span class="font-mono text-sm text-gray-300">{{ value }} min</span>
      </template>

      <template #cell(totalOTHours)="{ value }">
        <span
          class="font-mono font-bold text-sm"
          :class="
            value >= 10
              ? 'text-red-400'
              : value >= 5
                ? 'text-amber-400'
                : 'text-emerald-400'
          "
        >
          {{ value?.toFixed(1) }}h
        </span>
      </template>

      <template #cell(requestCount)="{ value }">
        <span
          class="px-2 py-0.5 rounded-full text-xs font-semibold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20"
        >
          {{ value }} reqs
        </span>
      </template>
    </DataTable>
  </div>
</template>
