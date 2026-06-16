<script setup>
import { onMounted, computed, ref, reactive } from "vue";
import { useLeaveStore } from "../../stores/leave";
import DataTable from "../../components/DataTable.vue";

const leaveStore = useLeaveStore();

// Modal UI States
const isModalOpen = ref(false);
const isSubmitting = ref(false);

// Stores values for all types concurrently
const form = reactive({
  annual_leave: null,
  permission_personal: null,
  permission_non_personal: null,
});

onMounted(() => {
  leaveStore.fetchBalances();
});

const closeModal = () => {
  isModalOpen.value = false;
  form.annual_leave = null;
  form.permission_personal = null;
  form.permission_non_personal = null;
};

// Handle Form Submission from the Card
const submitAllocation = async () => {
  isSubmitting.value = true;
  try {
    // If store supports multi-allocation payload
    if (leaveStore.allocateBulkGlobally) {
      await leaveStore.allocateBulkGlobally({ ...form });
    } else {
      // Local reactive iteration simulation matching all keys
      leaveStore.balances.forEach((b) => {
        const addedDays = form[b.type];
        if (addedDays && addedDays > 0) {
          b.allocated += addedDays;
          b.remaining = b.allocated - b.used;
        }
      });
    }
    closeModal();
  } catch (error) {
    console.error("Bulk allocation failed:", error);
  } finally {
    isSubmitting.value = false;
  }
};

// Subtotal Filters
const totalAnnualRemaining = computed(() => {
  return (
    leaveStore.balances
      ?.filter((b) => b.type === "annual_leave")
      .reduce((sum, item) => sum + (item.remaining || 0), 0) || 0
  );
});

const totalPersonalRemaining = computed(() => {
  return (
    leaveStore.balances
      ?.filter((b) => b.type === "permission_personal")
      .reduce((sum, item) => sum + (item.remaining || 0), 0) || 0
  );
});

const totalNonPersonalRemaining = computed(() => {
  return (
    leaveStore.balances
      ?.filter((b) => b.type === "permission_non_personal")
      .reduce((sum, item) => sum + (item.remaining || 0), 0) || 0
  );
});
</script>
<template>
  <div>
    <div
      class="mb-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4"
    >
      <div>
        <h2 class="text-2xl font-bold text-gray-100">Leave Balances</h2>
        <p class="text-gray-400 text-sm mt-1">
          Current year allocations across all employees
        </p>
      </div>

      <button
        @click="isModalOpen = true"
        class="bg-indigo-600 hover:bg-indigo-700 text-white font-medium px-4 py-2 rounded-lg transition-colors shadow-sm flex items-center gap-2"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          class="h-5 w-5"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M12 6v6m0 0v6m0-6h6m-6 0H6"
          />
        </svg>
        Allocate Globally
      </button>
    </div>

    <div
      v-if="isModalOpen"
      class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
      @click.self="closeModal"
    >
      <div
        class="bg-gray-800 border border-gray-700 w-full max-w-lg rounded-xl p-6 shadow-xl animate-fade-in"
      >
        <div class="flex justify-between items-center mb-6">
          <div>
            <h3 class="text-lg font-bold text-gray-100">
              Global Leave Allocation
            </h3>
            <p class="text-xs text-gray-400 mt-0.5">
              Set days for all types simultaneously
            </p>
          </div>
          <button @click="closeModal" class="text-gray-400 hover:text-gray-200">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              class="h-6 w-6"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        <form @submit.prevent="submitAllocation" class="space-y-5">
          <div
            class="p-3 bg-gray-900/50 rounded-lg border border-emerald-500/20"
          >
            <label
              class="flex items-center justify-between text-sm font-medium text-emerald-400 mb-2"
            >
              <span>Annual Leave</span>
              <span
                class="text-xs bg-emerald-500/10 px-2 py-0.5 rounded text-emerald-400"
                >Green</span
              >
            </label>
            <input
              v-model.number="form.annual_leave"
              type="number"
              min="0"
              placeholder="0 days"
              class="w-full bg-gray-900 border border-gray-700 rounded-lg px-3 py-2 text-gray-100 focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div class="p-3 bg-gray-900/50 rounded-lg border border-blue-500/20">
            <label
              class="flex items-center justify-between text-sm font-medium text-blue-400 mb-2"
            >
              <span>Permission with personal reason</span>
              <span
                class="text-xs bg-blue-500/10 px-2 py-0.5 rounded text-blue-400"
                >Blue</span
              >
            </label>
            <input
              v-model.number="form.permission_personal"
              type="number"
              min="0"
              placeholder="0 days"
              class="w-full bg-gray-900 border border-gray-700 rounded-lg px-3 py-2 text-gray-100 focus:outline-none focus:border-blue-500"
            />
          </div>

          <div class="p-3 bg-gray-900/50 rounded-lg border border-amber-500/20">
            <label
              class="flex items-center justify-between text-sm font-medium text-amber-400 mb-2"
            >
              <span>Permission with non-personal reason</span>
              <span
                class="text-xs bg-amber-500/10 px-2 py-0.5 rounded text-amber-400"
                >Yellow</span
              >
            </label>
            <input
              v-model.number="form.permission_non_personal"
              type="number"
              min="0"
              placeholder="0 days"
              class="w-full bg-gray-900 border border-gray-700 rounded-lg px-3 py-2 text-gray-100 focus:outline-none focus:border-amber-500"
            />
          </div>

          <div class="flex justify-end gap-3 pt-4 border-t border-gray-700">
            <button
              type="button"
              @click="closeModal"
              class="px-4 py-2 text-sm font-medium text-gray-400 hover:text-gray-200"
            >
              Cancel
            </button>
            <button
              type="submit"
              :disabled="isSubmitting"
              class="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-800 text-white text-sm font-medium rounded-lg transition-colors shadow-md"
            >
              {{ isSubmitting ? "Allocating..." : "Apply Allocation" }}
            </button>
          </div>
        </form>
      </div>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
      <div
        class="bg-gray-800 p-4 rounded-xl border border-gray-700 flex items-center justify-between"
      >
        <div>
          <p class="text-sm text-gray-400 font-medium">Annual Leave</p>
          <p class="text-2xl font-bold text-emerald-400 mt-1">
            {{ totalAnnualRemaining }} days left
          </p>
        </div>
        <div
          class="relative w-16 h-16 flex items-center justify-center rounded-full border-4 border-emerald-500/20"
        >
          <div
            class="absolute inset-0 rounded-full border-4 border-emerald-400 border-t-transparent animate-spin-slow"
          ></div>
          <span class="text-xs text-emerald-400 font-bold">AL</span>
        </div>
      </div>

      <div
        class="bg-gray-800 p-4 rounded-xl border border-gray-700 flex items-center justify-between"
      >
        <div>
          <p class="text-sm text-gray-400 font-medium">Personal Leave</p>
          <p class="text-2xl font-bold text-blue-400 mt-1">
            {{ totalPersonalRemaining }} days left
          </p>
        </div>
        <div
          class="relative w-16 h-16 flex items-center justify-center rounded-full border-4 border-blue-500/20"
        >
          <div
            class="absolute inset-0 rounded-full border-4 border-blue-400 border-t-transparent"
          ></div>
          <span class="text-xs text-blue-400 font-bold">PL</span>
        </div>
      </div>

      <div
        class="bg-gray-800 p-4 rounded-xl border border-gray-700 flex items-center justify-between"
      >
        <div>
          <p class="text-sm text-gray-400 font-medium">Non-Personal Leave</p>
          <p class="text-2xl font-bold text-amber-400 mt-1">
            {{ totalNonPersonalRemaining }} days left
          </p>
        </div>
        <div
          class="relative w-16 h-16 flex items-center justify-center rounded-full border-4 border-amber-500/20"
        >
          <div
            class="absolute inset-0 rounded-full border-4 border-amber-400 border-t-transparent"
          ></div>
          <span class="text-xs text-amber-400 font-bold">NPL</span>
        </div>
      </div>
    </div>

    <DataTable
      title="Employee Balances"
      :columns="[
        { key: 'employeeId.name', label: 'Employee' },
        { key: 'type', label: 'Leave Type' },
        { key: 'allocated', label: 'Allocated' },
        { key: 'used', label: 'Used' },
        { key: 'remaining', label: 'Remaining' },
      ]"
      :data="leaveStore.balances"
      :loading="leaveStore.loading"
    >
      <template #cell(type)="{ value }">
        <span class="capitalize">{{ value?.replace(/_/g, " ") }}</span>
      </template>
      <template #cell(remaining)="{ value }">
        <span
          class="font-bold"
          :class="value > 0 ? 'text-emerald-400' : 'text-red-400'"
        >
          {{ value }} days
        </span>
      </template>
    </DataTable>
  </div>
</template>

<style scoped>
.animate-spin-slow {
  animation: spin 8s linear infinite;
}
.animate-fade-in {
  animation: fadeIn 0.2s ease-out forwards;
}
@keyframes spin {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}
@keyframes fadeIn {
  from {
    opacity: 0;
    transform: scale(0.95);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
}
</style>
