<template>
  <div>
    <div class="mb-8">
      <h2 class="text-3xl font-bold text-gray-100 tracking-tight">Dashboard Overview</h2>
      <p class="text-gray-400 mt-2">Welcome back. Here is today's summary.</p>
    </div>

    <div v-if="loading" class="flex justify-center py-20">
      <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500"></div>
    </div>

    <template v-else>
      <!-- Stats Grid -->
      <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6 mb-8">
        <StatCard 
          title="Total Employees" 
          :value="reportsStore.headcount?.totalActive || 0" 
          :trend="2.4"
          color="purple"
        >
          <template #icon>
            <svg class="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
          </template>
        </StatCard>

        <StatCard 
          title="Live Check-ins" 
          :value="attendanceStore.live.length" 
          color="success"
        >
          <template #icon>
            <svg class="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </template>
        </StatCard>

        <StatCard 
          title="Pending Leave" 
          :value="pendingLeaveCount" 
          color="warning"
        >
          <template #icon>
            <svg class="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </template>
        </StatCard>

        <StatCard 
          title="Pending OT" 
          :value="pendingOTCount" 
          color="danger"
        >
          <template #icon>
            <svg class="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </template>
        </StatCard>
      </div>

      <!-- Live Attendance Preview -->
      <div class="mb-8">
        <DataTable 
          title="Recently Checked In" 
          :columns="[
            { key: 'employeeId.name', label: 'Employee' },
            { key: 'employeeId.department.name', label: 'Department' },
            { key: 'checkIn.time', label: 'Time' },
            { key: 'status', label: 'Status' }
          ]"
          :data="recentLive"
        >
          <template #cell(employeeId.name)="{ item }">
            <div class="flex items-center gap-3">
              <div class="w-8 h-8 rounded-full bg-primary-500/20 text-primary-400 flex items-center justify-center font-bold text-xs">
                {{ item.employeeId?.name?.substring(0, 2).toUpperCase() }}
              </div>
              <span class="font-medium">{{ item.employeeId?.name }}</span>
            </div>
          </template>
          <template #cell(checkIn.time)="{ value }">
            {{ value ? new Date(value).toLocaleTimeString() : '-' }}
          </template>
          <template #cell(status)="{ value }">
            <StatusBadge :status="value" />
          </template>
        </DataTable>
      </div>
    </template>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { useReportsStore } from '../../stores/reports';
import { useAttendanceStore } from '../../stores/attendance';
import { useLeaveStore } from '../../stores/leave';
import StatCard from '../../components/StatCard.vue';
import DataTable from '../../components/DataTable.vue';
import StatusBadge from '../../components/StatusBadge.vue';

const reportsStore = useReportsStore();
const attendanceStore = useAttendanceStore();
const leaveStore = useLeaveStore();

const loading = ref(true);

const pendingLeaveCount = computed(() => {
  return leaveStore.requests.filter(r => r.status === 'PENDING').length;
});

const pendingOTCount = computed(() => {
  return attendanceStore.overtime.filter(o => o.status === 'PENDING').length;
});

const recentLive = computed(() => {
  return [...attendanceStore.live]
    .sort((a, b) => new Date(b.checkIn.time) - new Date(a.checkIn.time))
    .slice(0, 5);
});

onMounted(async () => {
  loading.value = true;
  await Promise.all([
    reportsStore.fetchHeadcount(),
    attendanceStore.fetchLive(),
    attendanceStore.fetchOvertime({ status: 'PENDING' }),
    leaveStore.fetchRequests({ status: 'PENDING' })
  ]);
  loading.value = false;
});
</script>