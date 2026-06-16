<script setup>
import { onMounted } from "vue";
import { useLeaveStore } from "../../stores/leave";

const leaveStore = useLeaveStore();

onMounted(() => {
  leaveStore.fetchPolicies();
});
</script>
<template>
  <div>
    <div class="mb-6 flex justify-between items-center">
      <div>
        <h2 class="text-2xl font-bold text-gray-100">Leave Policies</h2>
        <p class="text-gray-400 text-sm mt-1">
          Configure company leave types and accruals
        </p>
      </div>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div
        v-for="policy in leaveStore.policies"
        :key="policy._id"
        class="glass-card"
      >
        <div class="flex justify-between items-start mb-4">
          <h3 class="font-bold text-lg text-primary-400">{{ policy.label }}</h3>
          <span
            class="text-xs bg-gray-800 px-2 py-1 rounded border border-gray-700"
            >{{ policy.accrualType }}</span
          >
        </div>

        <div class="space-y-3 mt-4 text-sm">
          <div class="flex justify-between border-b border-gray-800 pb-2">
            <span class="text-gray-400">Days Per Year</span>
            <span class="font-medium text-gray-200">{{
              policy.daysPerYear
            }}</span>
          </div>
          <div class="flex justify-between border-b border-gray-800 pb-2">
            <span class="text-gray-400">Paid Leave</span>
            <span class="font-medium text-gray-200">{{
              policy.isPaid ? "Yes" : "No"
            }}</span>
          </div>
          <div class="flex justify-between border-b border-gray-800 pb-2">
            <span class="text-gray-400">Requires Document</span>
            <span class="font-medium text-gray-200">{{
              policy.requiresDocument ? "Yes" : "No"
            }}</span>
          </div>
          <div class="flex justify-between pb-2">
            <span class="text-gray-400">Carry Over Cap</span>
            <span class="font-medium text-gray-200"
              >{{ policy.carryOverCap }} days</span
            >
          </div>
        </div>

        <button class="w-full mt-4 btn-secondary text-sm">Edit Policy</button>
      </div>
    </div>
  </div>
</template>
