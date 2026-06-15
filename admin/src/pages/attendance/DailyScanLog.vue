<template>
  <div>
    <div class="mb-6">
      <h2 class="text-2xl font-bold text-gray-100">Daily Scan Logs</h2>
      <p class="text-gray-400 text-sm mt-1">Full history of check-ins and check-outs</p>
    </div>

    <DataTable 
      title="Attendance History"
      :columns="[
        { key: 'date', label: 'Date' },
        { key: 'employeeId.name', label: 'Employee' },
        { key: 'checkIn.time', label: 'Check In' },
        { key: 'checkOut.time', label: 'Check Out' },
        { key: 'status', label: 'Status' },
        { key: 'geofenceViolation', label: 'Flags' }
      ]"
      :data="attendanceStore.logs"
      :loading="attendanceStore.loading"
      :pagination="attendanceStore.pagination"
      @page-change="changePage"
    >
      <template #cell(date)="{ value }">
        {{ new Date(value).toLocaleDateString() }}
      </template>
      <template #cell(checkIn.time)="{ value }">
        <span v-if="value" class="text-emerald-400">{{ new Date(value).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) }}</span>
        <span v-else class="text-gray-600">-</span>
      </template>
      <template #cell(checkOut.time)="{ value }">
        <span v-if="value" class="text-blue-400">{{ new Date(value).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) }}</span>
        <span v-else class="text-gray-600">-</span>
      </template>
      <template #cell(status)="{ value }">
        <StatusBadge :status="value" />
      </template>
      <template #cell(geofenceViolation)="{ value }">
        <span v-if="value" class="inline-flex items-center gap-1 text-xs text-amber-400 bg-amber-400/10 px-2 py-1 rounded">
          <svg class="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
          Out of bounds
        </span>
        <span v-else class="text-gray-500">-</span>
      </template>
    </DataTable>
  </div>
</template>

<script setup>
import { onMounted } from 'vue';
import { useAttendanceStore } from '../../stores/attendance';
import DataTable from '../../components/DataTable.vue';
import StatusBadge from '../../components/StatusBadge.vue';

const attendanceStore = useAttendanceStore();

const loadData = async (page = 1) => {
  await attendanceStore.fetchLogs({ page });
};

const changePage = (p) => loadData(p);

onMounted(() => {
  loadData();
});
</script>