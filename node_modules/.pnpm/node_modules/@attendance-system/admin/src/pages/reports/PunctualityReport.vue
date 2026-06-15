<template>
  <div>
    <div class="mb-6 flex justify-between items-center">
      <div>
        <h2 class="text-2xl font-bold text-gray-100">Punctuality Report</h2>
        <p class="text-gray-400 text-sm mt-1">Aggregated employee attendance statistics</p>
      </div>
      <button class="btn-secondary flex items-center gap-2">
        <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
        </svg>
        Export CSV
      </button>
    </div>

    <DataTable 
      title="Punctuality Overview"
      :columns="[
        { key: 'employee.name', label: 'Employee' },
        { key: 'totalDays', label: 'Total Days' },
        { key: 'onTimeDays', label: 'On Time' },
        { key: 'lateDays', label: 'Late' },
        { key: 'earlyOutDays', label: 'Early Out' },
        { key: 'absentDays', label: 'Absent' },
        { key: 'lateRate', label: 'Late %' }
      ]"
      :data="reportsStore.punctuality"
      :loading="reportsStore.loading"
    >
      <template #cell(lateRate)="{ value }">
        <div class="flex items-center gap-2">
          <div class="w-full bg-gray-800 rounded-full h-1.5">
            <div class="bg-red-500 h-1.5 rounded-full" :style="{ width: `${value}%` }"></div>
          </div>
          <span class="text-xs" :class="value > 10 ? 'text-red-400' : 'text-gray-400'">{{ value.toFixed(1) }}%</span>
        </div>
      </template>
    </DataTable>
  </div>
</template>

<script setup>
import { onMounted } from 'vue';
import { useReportsStore } from '../../stores/reports';
import DataTable from '../../components/DataTable.vue';

const reportsStore = useReportsStore();

onMounted(() => {
  reportsStore.fetchPunctuality();
});
</script>