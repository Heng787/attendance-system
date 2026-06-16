<script setup>
defineProps({
  title: String,
  columns: {
    type: Array,
    required: true, // { key: 'name', label: 'Name' }
  },
  data: {
    type: Array,
    required: true,
  },
  loading: Boolean,
  pagination: Object, // { page, limit, total, totalPages }
});

defineEmits(["page-change"]);

const getNestedValue = (obj, path) => {
  return path.split(".").reduce((acc, part) => acc && acc[part], obj);
};
</script>
<template>
  <div class="glass-card overflow-hidden !p-0">
    <div
      class="p-4 border-b border-gray-800 flex justify-between items-center bg-dark-800/30"
    >
      <h3 class="font-semibold text-gray-200">{{ title }}</h3>
      <slot name="header-actions"></slot>
    </div>

    <div class="overflow-x-auto">
      <table class="w-full text-left text-sm whitespace-nowrap">
        <thead class="text-xs text-gray-400 uppercase bg-dark-900/50">
          <tr>
            <th
              v-for="col in columns"
              :key="col.key"
              class="px-6 py-4 font-semibold tracking-wider"
            >
              {{ col.label }}
            </th>
          </tr>
        </thead>
        <tbody class="divide-y divide-gray-800/50">
          <tr
            v-for="(row, idx) in data"
            :key="row._id || idx"
            class="hover:bg-dark-800/30 transition-colors"
          >
            <td v-for="col in columns" :key="col.key" class="px-6 py-4">
              <slot
                :name="'cell(' + col.key + ')'"
                :item="row"
                :value="getNestedValue(row, col.key)"
              >
                {{ getNestedValue(row, col.key) || "-" }}
              </slot>
            </td>
          </tr>
          <tr v-if="!loading && data.length === 0">
            <td
              :colspan="columns.length"
              class="px-6 py-12 text-center text-gray-500"
            >
              No data available
            </td>
          </tr>
          <tr v-if="loading">
            <td :colspan="columns.length" class="px-6 py-12 text-center">
              <div
                class="inline-block animate-spin w-6 h-6 border-2 border-primary-500 border-t-transparent rounded-full"
              ></div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Pagination -->
    <div
      v-if="pagination && pagination.totalPages > 1"
      class="p-4 border-t border-gray-800 flex items-center justify-between bg-dark-800/30 text-sm"
    >
      <span class="text-gray-400">
        Showing page
        <span class="font-medium text-gray-200">{{ pagination.page }}</span> of
        <span class="font-medium text-gray-200">{{
          pagination.totalPages
        }}</span>
        ({{ pagination.total }} total items)
      </span>
      <div class="flex gap-2">
        <button
          @click="$emit('page-change', pagination.page - 1)"
          :disabled="pagination.page <= 1"
          class="px-3 py-1.5 rounded-lg border border-gray-700 bg-dark-900 text-gray-300 hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          Previous
        </button>
        <button
          @click="$emit('page-change', pagination.page + 1)"
          :disabled="pagination.page >= pagination.totalPages"
          class="px-3 py-1.5 rounded-lg border border-gray-700 bg-dark-900 text-gray-300 hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          Next
        </button>
      </div>
    </div>
  </div>
</template>
