<template>
  <div>
    <div class="mb-6">
      <h2 class="text-2xl font-bold text-gray-100">Overtime Requests</h2>
      <p class="text-gray-400 text-sm mt-1">Review and approve overtime hours automatically detected</p>
    </div>

    <DataTable 
      title="Pending Overtime"
      :columns="[
        { key: 'createdAt', label: 'Date' },
        { key: 'employeeId.name', label: 'Employee' },
        { key: 'attendanceLogId.checkOut.time', label: 'Check Out' },
        { key: 'overtimeMinutes', label: 'OT Minutes' },
        { key: 'status', label: 'Status' },
        { key: 'actions', label: 'Actions' }
      ]"
      :data="attendanceStore.overtime"
      :loading="attendanceStore.loading"
      :pagination="attendanceStore.pagination"
      @page-change="changePage"
    >
      <template #cell(createdAt)="{ value }">
        {{ new Date(value).toLocaleDateString() }}
      </template>
      <template #cell(attendanceLogId.checkOut.time)="{ value }">
        {{ value ? new Date(value).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) : '-' }}
      </template>
      <template #cell(overtimeMinutes)="{ value }">
        <span class="font-bold text-gray-200">{{ value }} min</span>
      </template>
      <template #cell(status)="{ value }">
        <StatusBadge :status="value" />
      </template>
      <template #cell(actions)="{ item }">
        <div v-if="item.status === 'PENDING'" class="flex gap-2">
          <button @click="approve(item._id)" class="text-emerald-400 hover:text-emerald-300 px-3 py-1 bg-emerald-500/10 rounded transition-colors text-sm">
            Approve
          </button>
          <button @click="reject(item._id)" class="text-red-400 hover:text-red-300 px-3 py-1 bg-red-500/10 rounded transition-colors text-sm">
            Reject
          </button>
        </div>
        <span v-else class="text-gray-600 text-sm italic">Reviewed</span>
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
  await attendanceStore.fetchOvertime({ page });
};

const changePage = (p) => loadData(p);

const approve = async (id) => {
  await attendanceStore.approveOvertime(id);
  loadData(attendanceStore.pagination.page);
};

const reject = async (id) => {
  await attendanceStore.rejectOvertime(id);
  loadData(attendanceStore.pagination.page);
};

onMounted(() => {
  loadData();
});
</script>