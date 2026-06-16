<script setup>
import { ref, onMounted, reactive } from "vue";
import api from "../../api/client";
import DataTable from "../../components/DataTable.vue";

const logs = ref([]);
const loading = ref(false);
const pagination = ref({ page: 1, totalPages: 1, total: 0 });

// Interactive Row Drawer Sets
const expandedRows = ref(new Set());

// Track query filters reactively
const filters = reactive({
  search: "",
  actionType: "",
  targetCollection: "",
});

// Utility to bounce debounce timer out
let debounceTimeout = null;

const loadData = async (page = 1) => {
  loading.value = true;
  try {
    const res = await api.get("/audit", {
      params: {
        page,
        search: filters.search,
        action: filters.actionType,
        target: filters.targetCollection,
      },
    });
    logs.value = res.data;
    pagination.value = res.pagination;
  } catch (err) {
    console.error("Failed downloading system audit trail logs:", err);
  } finally {
    loading.value = false;
  }
};

const changePage = (p) => loadData(p);

// Instant Query Triggers & Debounced Input Management
const handleFilterChange = () => {
  clearTimeout(debounceTimeout);
  debounceTimeout = setTimeout(() => {
    loadData(1);
  }, 350);
};

const toggleRowInspector = (id) => {
  if (expandedRows.value.has(id)) {
    expandedRows.value.delete(id);
  } else {
    expandedRows.value.add(id);
  }
};

// Map threat/security risks to appropriate color treatments immediately
const getActionClass = (action) => {
  const act = String(action).toUpperCase();
  if (act.includes("DELETE") || act.includes("REMOVE")) {
    return "bg-red-500/10 text-red-400 border border-red-500/20";
  }
  if (act.includes("CREATE") || act.includes("POST")) {
    return "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20";
  }
  if (act.includes("UPDATE") || act.includes("PATCH") || act.includes("PUT")) {
    return "bg-amber-500/10 text-amber-400 border border-amber-500/20";
  }
  return "bg-indigo-500/10 text-indigo-400 border border-indigo-500/20";
};

onMounted(() => {
  loadData();
});
</script>
<template>
  <div>
    <!-- Header Section -->
    <div class="mb-6">
      <h2 class="text-2xl font-bold text-gray-100">Audit Logs</h2>
      <p class="text-gray-400 text-sm mt-1">
        System activity, behavioral tracking, and security trails
      </p>
    </div>

    <!-- Productivity Filters Panel -->
    <div
      class="bg-gray-800 border border-gray-700 rounded-xl p-4 mb-6 grid grid-cols-1 sm:grid-cols-3 gap-4"
    >
      <!-- Search Input -->
      <div>
        <label
          class="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1"
          >Search User</label
        >
        <input
          v-model="filters.search"
          @input="handleFilterChange"
          type="text"
          placeholder="Search admin name..."
          class="w-full bg-gray-900 border border-gray-700 rounded-lg px-3 py-2 text-sm text-gray-100 focus:outline-none focus:border-indigo-500"
        />
      </div>

      <!-- Action Type Group Filter -->
      <div>
        <label
          class="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1"
          >Filter Action</label
        >
        <select
          v-model="filters.actionType"
          @change="handleFilterChange"
          class="w-full bg-gray-900 border border-gray-700 rounded-lg px-3 py-2 text-sm text-gray-100 focus:outline-none focus:border-indigo-500"
        >
          <option value="">All Actions</option>
          <option value="CREATE">CREATE</option>
          <option value="UPDATE">UPDATE</option>
          <option value="DELETE">DELETE</option>
          <option value="LOGIN">LOGIN/LOGOUT</option>
        </select>
      </div>

      <!-- Target Module Filter -->
      <div>
        <label
          class="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1"
          >Target Module</label
        >
        <select
          v-model="filters.targetCollection"
          @change="handleFilterChange"
          class="w-full bg-gray-900 border border-gray-700 rounded-lg px-3 py-2 text-sm text-gray-100 focus:outline-none focus:border-indigo-500"
        >
          <option value="">All Modules</option>
          <option value="employees">Employees</option>
          <option value="leaves">Leaves</option>
          <option value="attendance">Attendance</option>
          <option value="users">System Users</option>
        </select>
      </div>
    </div>

    <!-- Enhanced Data Table -->
    <DataTable
      title="System Audit Trail"
      :columns="[
        { key: 'createdAt', label: 'Timestamp' },
        { key: 'adminId.name', label: 'User' },
        { key: 'action', label: 'Action' },
        { key: 'targetCollection', label: 'Target Module' },
        { key: 'ip', label: 'IP Address' },
        { key: 'details', label: 'Inspect' },
      ]"
      :data="logs"
      :loading="loading"
      :pagination="pagination"
      @page-change="changePage"
    >
      <!-- Refined Timestamps -->
      <template #cell(createdAt)="{ value }">
        <span class="text-xs font-mono text-gray-300">
          {{
            new Date(value).toLocaleString([], {
              dateStyle: "short",
              timeStyle: "medium",
            })
          }}
        </span>
      </template>

      <!-- High Contrast Semantic Action Badges -->
      <template #cell(action)="{ value }">
        <span
          class="text-xs font-mono font-bold px-2 py-0.5 rounded uppercase tracking-wider"
          :class="getActionClass(value)"
        >
          {{ value }}
        </span>
      </template>

      <!-- Target Module Label Normalizer -->
      <template #cell(targetCollection)="{ value }">
        <span class="text-sm font-medium text-gray-300 capitalize">
          {{ value?.replace(/_/g, " ") || "-" }}
        </span>
      </template>

      <!-- Quick IP Identifier Link -->
      <template #cell(ip)="{ value }">
        <span
          class="text-xs font-mono text-gray-400 bg-gray-900/50 px-2 py-1 rounded"
        >
          {{ value || "System Internal" }}
        </span>
      </template>

      <!-- Metadata Dropdown Drawer Activator -->
      <template #cell(details)="{ item }">
        <button
          @click="toggleRowInspector(item._id)"
          class="text-xs font-medium text-indigo-400 hover:text-indigo-300 transition-colors flex items-center gap-1"
        >
          <span>{{ expandedRows.has(item._id) ? "Hide" : "Inspect" }}</span>
          <svg
            xmlns="http://www.w3.org/2000/svg"
            class="h-3 w-3 transform transition-transform"
            :class="{ 'rotate-180': expandedRows.has(item._id) }"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M19 9l-7 7-7-7"
            />
          </svg>
        </button>
      </template>

      <!-- Custom sub-row insertion logic if your DataTable yields support, or secondary layout component helper -->
      <template #row-extension="{ item }">
        <div
          v-if="expandedRows.has(item._id)"
          class="p-4 bg-gray-900/80 border-t border-gray-700 font-mono text-xs rounded-b-lg overflow-x-auto max-w-full text-left"
        >
          <p class="text-indigo-400 font-bold mb-2">
            // Change Payload Summary
          </p>
          <pre class="text-emerald-400">{{
            JSON.stringify(
              item.payload || { info: "No direct changes recorded" },
              null,
              2,
            )
          }}</pre>
        </div>
      </template>
    </DataTable>
  </div>
</template>
