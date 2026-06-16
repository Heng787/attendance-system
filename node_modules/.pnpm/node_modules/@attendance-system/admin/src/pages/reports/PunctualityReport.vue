<script setup>
import { onMounted, reactive, computed } from "vue";
import { useReportsStore } from "../../stores/reports";
import DataTable from "../../components/DataTable.vue";

const reportsStore = useReportsStore();

// Advanced Reactive Management Filters
const filters = reactive({
  search: "",
  department: "",
  onlyChronic: false,
});

onMounted(() => {
  reportsStore.fetchPunctuality();
});

// Dynamic Semantic Color Mappings Engine based on Compliance thresholds
const getRateColorClass = (rate) => {
  if (rate >= 15) return "bg-gradient-to-r from-red-500 to-rose-600"; // Critical Offender
  if (rate >= 7) return "bg-gradient-to-r from-amber-400 to-orange-500"; // Warning State
  return "bg-gradient-to-r from-emerald-400 to-teal-500"; // Excellent Standing
};

const getRateTextClass = (rate) => {
  if (rate >= 15) return "text-red-400 font-extrabold";
  if (rate >= 7) return "text-amber-400";
  return "text-emerald-400";
};

// Filter Analytics Pipeline calculations
const filteredReports = computed(() => {
  const dataset = reportsStore.punctuality || [];
  return dataset.filter((item) => {
    const matchesSearch =
      !filters.search ||
      item.employee?.name?.toLowerCase().includes(filters.search.toLowerCase());
    const matchesDept =
      !filters.department || item.employee?.department === filters.department;
    const matchesChronic = !filters.onlyChronic || (item.lateRate || 0) >= 15;
    return matchesSearch && matchesDept && matchesChronic;
  });
});

// Unique Departments Evaluator for Form Dropdowns
const uniqueDepartments = computed(() => {
  const dataset = reportsStore.punctuality || [];
  const depts = dataset
    .map((item) => item.employee?.department)
    .filter(Boolean);
  return [...new Set(depts)];
});

// Structural Company Wide Analytics Aggregators
const companyWideOnTimeRate = computed(() => {
  const dataset = reportsStore.punctuality || [];
  if (!dataset.length) return "0.0";
  const totalShifts = dataset.reduce(
    (sum, item) => sum + (item.totalDays || 0),
    0,
  );
  const totalOnTime = dataset.reduce(
    (sum, item) => sum + (item.onTimeDays || 0),
    0,
  );
  if (!totalShifts) return "0.0";
  return ((totalOnTime / totalShifts) * 100).toFixed(1);
});

const chronicOffendersCount = computed(() => {
  return (reportsStore.punctuality || []).filter(
    (item) => (item.lateRate || 0) >= 15,
  ).length;
});

const totalAbsentDays = computed(() => {
  return (reportsStore.punctuality || []).reduce(
    (sum, item) => sum + (item.absentDays || 0),
    0,
  );
});

// Filter-aware Spreadsheet reporting engine
const exportFilteredCSV = () => {
  const data = filteredReports.value;
  if (!data.length) return;

  const headers = [
    "Employee",
    "Department",
    "Total Days",
    "On Time",
    "Late",
    "Early Out",
    "Absent",
    "Late Rate %",
  ];
  const rows = data.map((item) => [
    item.employee?.name || "",
    item.employee?.department || "",
    item.totalDays || 0,
    item.onTimeDays || 0,
    item.lateDays || 0,
    item.earlyOutDays || 0,
    item.absentDays || 0,
    `${(item.lateRate || 0).toFixed(1)}%`,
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
    `Filtered_Punctuality_Report_${new Date().toISOString().slice(0, 10)}.csv`,
  );
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};
</script>
<template>
  <div>
    <div
      class="mb-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4"
    >
      <div>
        <h2 class="text-2xl font-bold text-gray-100">
          Punctuality & Attendance Analytics
        </h2>
        <p class="text-gray-400 text-sm mt-1">
          Aggregated employee compliance statistics, trend baselines, and
          variance tracking
        </p>
      </div>

      <button
        @click="exportFilteredCSV"
        :disabled="reportsStore.loading || !filteredReports.length"
        class="w-full sm:w-auto bg-gray-800 hover:bg-gray-700 text-gray-200 border border-gray-700 rounded-lg px-4 py-2 text-sm font-medium transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
      >
        <svg
          class="w-4 h-4 text-gray-400"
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
        Export Report
      </button>
    </div>

    <div class="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
      <div
        class="bg-gray-800 border border-gray-700 p-4 rounded-xl flex items-center justify-between"
      >
        <div>
          <p
            class="text-xs font-semibold text-gray-400 uppercase tracking-wider"
          >
            Company Punctuality Rate
          </p>
          <p class="text-2xl font-bold mt-1 text-emerald-400">
            {{ companyWideOnTimeRate }}%
          </p>
        </div>
        <div
          class="p-2.5 bg-emerald-500/10 rounded-lg border border-emerald-500/20 text-emerald-400"
        >
          📈
        </div>
      </div>

      <div
        class="bg-gray-800 border border-gray-700 p-4 rounded-xl flex items-center justify-between"
      >
        <div>
          <p
            class="text-xs font-semibold text-gray-400 uppercase tracking-wider"
          >
            Chronic Late Offenders
          </p>
          <p
            class="text-2xl font-bold mt-1"
            :class="
              chronicOffendersCount > 0 ? 'text-red-400' : 'text-gray-400'
            "
          >
            {{ chronicOffendersCount }}
            <span class="text-xs font-medium text-gray-400">staff</span>
          </p>
        </div>
        <div
          class="p-2.5 bg-red-500/10 rounded-lg border border-red-500/20 text-red-400"
        >
          ⚠️
        </div>
      </div>

      <div
        class="bg-gray-800 border border-gray-700 p-4 rounded-xl flex items-center justify-between"
      >
        <div>
          <p
            class="text-xs font-semibold text-gray-400 uppercase tracking-wider"
          >
            Total Absences (This Period)
          </p>
          <p class="text-2xl font-bold mt-1 text-indigo-400">
            {{ totalAbsentDays }} Days
          </p>
        </div>
        <div
          class="p-2.5 bg-indigo-500/10 rounded-lg border border-indigo-500/20 text-indigo-400"
        >
          🗓️
        </div>
      </div>
    </div>

    <div
      class="bg-gray-800 border border-gray-700 rounded-xl p-4 mb-6 flex flex-col md:flex-row items-end gap-4"
    >
      <div class="flex-1 w-full">
        <label
          class="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1"
          >Search Employee</label
        >
        <input
          v-model="filters.search"
          type="text"
          placeholder="Filter by employee name..."
          class="w-full bg-gray-900 border border-gray-700 rounded-lg px-3 py-2 text-sm text-gray-100 focus:outline-none focus:border-indigo-500"
        />
      </div>

      <div class="w-full md:w-64">
        <label
          class="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1"
          >Filter Department</label
        >
        <select
          v-model="filters.department"
          class="w-full bg-gray-900 border border-gray-700 rounded-lg px-3 py-2 text-sm text-gray-100 focus:outline-none focus:border-indigo-500"
        >
          <option value="">All Departments</option>
          <option v-for="dept in uniqueDepartments" :key="dept" :value="dept">
            {{ dept }}
          </option>
        </select>
      </div>

      <div class="w-full md:w-auto">
        <button
          @click="filters.onlyChronic = !filters.onlyChronic"
          class="w-full md:w-auto px-4 py-2 text-sm font-medium rounded-lg border transition-all flex items-center justify-center gap-2"
          :class="
            filters.onlyChronic
              ? 'bg-red-500/10 border-red-500 text-red-400 shadow-sm'
              : 'bg-gray-900 border-gray-700 text-gray-400 hover:text-gray-200 hover:border-gray-600'
          "
        >
          <span>🎯 Show Only Chronic Late (>15%)</span>
        </button>
      </div>
    </div>

    <DataTable
      title="Punctuality Performance Trail"
      :columns="[
        { key: 'employee.name', label: 'Employee' },
        { key: 'employee.department', label: 'Department' },
        { key: 'totalDays', label: 'Logged Shifts' },
        { key: 'onTimeDays', label: 'On Time' },
        { key: 'lateDays', label: 'Late' },
        { key: 'earlyOutDays', label: 'Early Out' },
        { key: 'absentDays', label: 'Absent' },
        { key: 'lateRate', label: 'Late Rate Breakdown' },
      ]"
      :data="filteredReports"
      :loading="reportsStore.loading"
    >
      <template #cell(employee.name)="{ item }">
        <span class="font-semibold text-gray-100">{{
          item.employee?.name
        }}</span>
      </template>

      <template #cell(employee.department)="{ value }">
        <span
          class="text-xs font-medium text-gray-400 uppercase tracking-wider bg-gray-900/40 px-2 py-0.5 rounded border border-gray-700/40"
        >
          {{ value || "General" }}
        </span>
      </template>

      <template #cell(onTimeDays)="{ value }">
        <span class="font-medium text-emerald-400 font-mono">{{ value }}d</span>
      </template>

      <template #cell(lateDays)="{ value }">
        <span
          class="font-mono"
          :class="value > 3 ? 'text-amber-400 font-semibold' : 'text-gray-300'"
          >{{ value }}d</span
        >
      </template>

      <template #cell(earlyOutDays)="{ value }">
        <span class="text-gray-400 font-mono">{{ value }}d</span>
      </template>

      <template #cell(absentDays)="{ value }">
        <span
          class="font-mono"
          :class="value > 0 ? 'text-red-400 font-bold' : 'text-gray-500'"
          >{{ value }}d</span
        >
      </template>

      <template #cell(lateRate)="{ value }">
        <div class="flex items-center gap-3 min-w-[140px]">
          <div
            class="w-full bg-gray-900 rounded-full h-2 border border-gray-700/50 p-[1px]"
          >
            <div
              class="h-full rounded-full transition-all duration-500"
              :class="getRateColorClass(value)"
              :style="{ width: `${Math.min(value, 100)}%` }"
            ></div>
          </div>
          <span
            class="text-xs font-mono font-bold w-10 text-right"
            :class="getRateTextClass(value)"
          >
            {{ value.toFixed(1) }}%
          </span>
        </div>
      </template>
    </DataTable>
  </div>
</template>
