<template>
  <div>
    <div class="mb-6 flex items-center justify-between">
      <div>
        <h2 class="text-2xl font-bold text-gray-100">Live Attendance</h2>
        <p class="text-gray-400 text-sm mt-1">Currently clocked-in employees today</p>
      </div>
      <button @click="loadData" class="btn-secondary flex items-center gap-2">
        <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
        </svg>
        Refresh
      </button>
    </div>

    <!-- Grid View for Live Employees -->
    <div v-if="attendanceStore.loading" class="flex justify-center py-20">
      <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500"></div>
    </div>
    
    <div v-else-if="attendanceStore.live.length === 0" class="glass-card text-center py-16">
      <div class="w-16 h-16 mx-auto bg-gray-800/50 rounded-full flex items-center justify-center mb-4">
        <svg class="w-8 h-8 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
        </svg>
      </div>
      <h3 class="text-lg font-medium text-gray-300">No active check-ins</h3>
      <p class="text-gray-500 mt-1">There are currently no employees checked in today.</p>
    </div>

    <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      <div 
        v-for="log in attendanceStore.live" 
        :key="log._id" 
        class="glass-card flex flex-col items-center text-center group"
      >
        <div class="relative w-20 h-20 mb-4">
          <div class="absolute inset-0 rounded-full bg-gradient-to-tr from-primary-500 to-emerald-500 animate-spin-slow opacity-20 group-hover:opacity-50 transition-opacity"></div>
          <div class="absolute inset-1 rounded-full bg-dark-800 flex items-center justify-center text-2xl font-bold text-gray-100 border border-gray-700">
            {{ log.employeeId?.name?.substring(0, 2).toUpperCase() }}
          </div>
          <div class="absolute bottom-0 right-0 w-4 h-4 rounded-full bg-emerald-500 border-2 border-dark-900"></div>
        </div>
        
        <h3 class="font-bold text-lg text-gray-100">{{ log.employeeId?.name }}</h3>
        <p class="text-xs text-gray-400 mt-1 mb-3">{{ log.employeeId?.department?.name || 'Unassigned' }}</p>
        
        <div class="w-full bg-dark-900/50 rounded-lg p-3 border border-gray-800">
          <div class="flex justify-between items-center text-sm mb-2">
            <span class="text-gray-500">In Time</span>
            <span class="font-medium text-gray-200">{{ new Date(log.checkIn?.time).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) }}</span>
          </div>
          <div class="flex justify-between items-center text-sm">
            <span class="text-gray-500">Status</span>
            <StatusBadge :status="log.status" />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { onMounted, onUnmounted } from 'vue';
import { useAttendanceStore } from '../../stores/attendance';
import StatusBadge from '../../components/StatusBadge.vue';

const attendanceStore = useAttendanceStore();
let intervalId = null;

const loadData = async () => {
  await attendanceStore.fetchLive();
};

onMounted(() => {
  loadData();
  intervalId = setInterval(loadData, 60000); // refresh every minute
});

onUnmounted(() => {
  if (intervalId) clearInterval(intervalId);
});
</script>