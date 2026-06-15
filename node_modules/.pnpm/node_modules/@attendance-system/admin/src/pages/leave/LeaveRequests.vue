<template>
  <div>
    <div class="mb-6">
      <h2 class="text-2xl font-bold text-gray-100">Leave Requests</h2>
      <p class="text-gray-400 text-sm mt-1">Manage employee time off</p>
    </div>

    <DataTable 
      title="All Requests"
      :columns="[
        { key: 'createdAt', label: 'Submitted' },
        { key: 'employeeId', label: 'Employee' }, { key: 'type', label: 'Type' },
        { key: 'startDate', label: 'Dates' },
        { key: 'totalDays', label: 'Days' },
        { key: 'status', label: 'Status' },
        { key: 'actions', label: 'Actions' }
      ]"
      :data="leaveStore.requests"
      :loading="leaveStore.loading"
      :pagination="leaveStore.pagination"
      @page-change="changePage"
    >
      <template #cell(createdAt)="{ value }">
        {{ value ? new Date(value).toLocaleDateString() : '' }}
      </template>

      <template #cell(employeeId)="{ item }">
        {{ item.employeeId?.name || 'N/A' }}
      </template>

      <template #cell(type)="{ value }">
        {{ value?.replace('_', ' ') }}
      </template>

      <template #cell(startDate)="{ item }">
        {{ new Date(item.startDate).toLocaleDateString() }} - {{ new Date(item.endDate).toLocaleDateString() }}
      </template>

      <template #cell(status)="{ value }">
        <StatusBadge :status="value" />
      </template>

      <template #cell(actions)="{ item }">
        <div v-if="item.status === 'PENDING'" class="flex gap-2">
          <button @click="openReviewModal(item, 'APPROVE')" class="text-emerald-400 hover:bg-emerald-500/20 px-2 py-1 rounded transition-colors">✓</button>
          <button @click="openReviewModal(item, 'REJECT')" class="text-red-400 hover:bg-red-500/20 px-2 py-1 rounded transition-colors">✕</button>
        </div>
      </template>
    </DataTable>

    <ConfirmModal 
      :is-open="modal.isOpen"
      :title="modal.action === 'APPROVE' ? 'Approve Leave' : 'Reject Leave'"
      :message="`Are you sure you want to ${modal.action?.toLowerCase()} this ${modal.request?.totalDays} day leave request?`"
      :confirm-text="modal.action === 'APPROVE' ? 'Approve' : 'Reject'"
      :is-danger="modal.action === 'REJECT'"
      :loading="modal.loading"
      @close="modal.isOpen = false"
      @confirm="submitReview"
    />
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useLeaveStore } from '../../stores/leave';
import DataTable from '../../components/DataTable.vue';
import StatusBadge from '../../components/StatusBadge.vue';
import ConfirmModal from '../../components/ConfirmModal.vue';

const leaveStore = useLeaveStore();

const modal = ref({
  isOpen: false,
  request: null,
  action: null,
  loading: false
});

const loadData = async (page = 1) => {
  try {
    await leaveStore.fetchRequests({ page });
  } catch (error) {
    console.error("Failed to load requests:", error);
  }
};

const changePage = (p) => loadData(p);

const openReviewModal = (req, action) => {
  modal.value.request = req;
  modal.value.action = action;
  modal.value.isOpen = true;
};

const submitReview = async () => {
  modal.value.loading = true;
  try {
    if (modal.value.action === 'APPROVE') {
      await leaveStore.approve(modal.value.request._id, 'Approved by admin');
    } else {
      await leaveStore.reject(modal.value.request._id, 'Rejected by admin');
    }
    modal.value.isOpen = false; // Only close on success
    await loadData(leaveStore.pagination.page);
  } catch (error) {
    console.error(`Failed to ${modal.value.action} request:`, error);
    // Ideally trigger a toast/notification warning here
  } finally {
    modal.value.loading = false;
  }
};

onMounted(() => {
  loadData();
});
</script>