<template>
  <div>
    <div class="mb-6 flex items-center justify-between">
      <div>
        <h2 class="text-2xl font-bold text-gray-100">Employees</h2>
        <p class="text-gray-400 text-sm mt-1">Manage workforce directory and access</p>
      </div>
      <button @click="openCreateModal" class="btn-primary flex items-center gap-2">
        <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
        </svg>
        Add Employee
      </button>
    </div>

    <DataTable 
      title="Employee Directory"
      :columns="[
        { key: 'name', label: 'Name' },
        { key: 'email', label: 'Email' },
        { key: 'role', label: 'Role' },
        { key: 'department.name', label: 'Department' },
        { key: 'isActive', label: 'Status' },
        { key: 'actions', label: 'Actions' }
      ]"
      :data="employeesStore.employees"
      :loading="employeesStore.loading"
      :pagination="employeesStore.pagination"
      @page-change="changePage"
    >
      <template #cell(name)="{ item }">
        <div class="font-medium text-gray-200">{{ item.name }}</div>
      </template>
      <template #cell(role)="{ value }">
        <span class="text-gray-300">{{ value?.replace('_', ' ') }}</span>
      </template>
      <template #cell(isActive)="{ value }">
        <StatusBadge :status="value ? 'ACTIVE' : 'INACTIVE'" />
      </template>
      <template #cell(actions)="{ item }">
        <button 
          @click="openEditModal(item)"
          class="text-primary-400 hover:text-primary-300 px-2 py-1 bg-primary-500/10 rounded mr-2 transition-colors"
        >
          Edit
        </button>
        <button 
          v-if="item.isActive" 
          @click="confirmDeactivate(item)"
          class="text-red-400 hover:text-red-300 px-2 py-1 bg-red-500/10 rounded transition-colors"
        >
          Deactivate
        </button>
      </template>
    </DataTable>

    <ConfirmModal 
      :is-open="deactivateModal.isOpen"
      title="Deactivate Employee"
      :message="`Are you sure you want to deactivate ${deactivateModal.employee?.name}? They will lose access to the system.`"
      confirm-text="Deactivate"
      is-danger
      :loading="deactivateModal.loading"
      @close="deactivateModal.isOpen = false"
      @confirm="handleDeactivate"
    />

    <EmployeeForm 
      :is-open="formModal.isOpen"
      :employee="formModal.employee"
      @close="formModal.isOpen = false"
      @save="handleFormSave"
    />
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useEmployeesStore } from '../../stores/employees';
import DataTable from '../../components/DataTable.vue';
import StatusBadge from '../../components/StatusBadge.vue';
import ConfirmModal from '../../components/ConfirmModal.vue';
import EmployeeForm from './EmployeeForm.vue';

const employeesStore = useEmployeesStore();

const deactivateModal = ref({
  isOpen: false,
  employee: null,
  loading: false
});

const formModal = ref({
  isOpen: false,
  employee: null
});

const loadData = async (page = 1) => {
  await employeesStore.fetchEmployees({ page });
};

const changePage = (p) => loadData(p);

const confirmDeactivate = (emp) => {
  deactivateModal.value.employee = emp;
  deactivateModal.value.isOpen = true;
};

const handleDeactivate = async () => {
  deactivateModal.value.loading = true;
  await employeesStore.deactivateEmployee(deactivateModal.value.employee._id);
  deactivateModal.value.loading = false;
  deactivateModal.value.isOpen = false;
  loadData(employeesStore.pagination.page);
};

const openCreateModal = () => {
  formModal.value.employee = null;
  formModal.value.isOpen = true;
};

const openEditModal = (emp) => {
  formModal.value.employee = emp;
  formModal.value.isOpen = true;
};

const handleFormSave = () => {
  formModal.value.isOpen = false;
  loadData(employeesStore.pagination.page);
};

onMounted(() => {
  loadData();
});
</script>