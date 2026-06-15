<template>
  <div>
    <div class="mb-6 flex justify-between items-center">
      <div>
        <h2 class="text-2xl font-bold text-gray-100">Leave Balances</h2>
        <p class="text-gray-400 text-sm mt-1">Current year allocations across all employees</p>
      </div>
    </div>

    <DataTable 
      title="Employee Balances"
      :columns="[
        { key: 'employeeId.name', label: 'Employee' },
        { key: 'type', label: 'Leave Type' },
        { key: 'allocated', label: 'Allocated' },
        { key: 'used', label: 'Used' },
        { key: 'remaining', label: 'Remaining' }
      ]"
      :data="leaveStore.balances"
      :loading="leaveStore.loading"
    >
      <template #cell(type)="{ value }">
        {{ value?.replace('_', ' ') }}
      </template>
      <template #cell(remaining)="{ value }">
        <span class="font-bold" :class="value > 0 ? 'text-emerald-400' : 'text-red-400'">
          {{ value }} days
        </span>
      </template>
    </DataTable>
  </div>
</template>

<script setup>
import { onMounted } from 'vue';
import { useLeaveStore } from '../../stores/leave';
import DataTable from '../../components/DataTable.vue';

const leaveStore = useLeaveStore();

onMounted(() => {
  leaveStore.fetchBalances();
});
</script>