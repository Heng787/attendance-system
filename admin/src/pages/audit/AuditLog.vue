<template>
  <div>
    <div class="mb-6 flex justify-between items-center">
      <div>
        <h2 class="text-2xl font-bold text-gray-100">Audit Logs</h2>
        <p class="text-gray-400 text-sm mt-1">System activity and security records</p>
      </div>
    </div>

    <DataTable 
      title="System Audit Trail"
      :columns="[
        { key: 'createdAt', label: 'Timestamp' },
        { key: 'adminId.name', label: 'User' },
        { key: 'action', label: 'Action' },
        { key: 'targetCollection', label: 'Target' },
        { key: 'ip', label: 'IP Address' }
      ]"
      :data="logs"
      :loading="loading"
      :pagination="pagination"
      @page-change="changePage"
    >
      <template #cell(createdAt)="{ value }">
        {{ new Date(value).toLocaleString() }}
      </template>
      <template #cell(action)="{ value }">
        <span class="text-xs font-mono bg-dark-800 text-primary-300 px-2 py-1 rounded">{{ value }}</span>
      </template>
    </DataTable>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import api from '../../api/client';
import DataTable from '../../components/DataTable.vue';

const logs = ref([]);
const loading = ref(false);
const pagination = ref({ page: 1, totalPages: 1, total: 0 });

const loadData = async (page = 1) => {
  loading.value = true;
  try {
    const res = await api.get('/audit', { params: { page } });
    logs.value = res.data;
    pagination.value = res.pagination;
  } catch (err) {
    console.error(err);
  } finally {
    loading.value = false;
  }
};

const changePage = (p) => loadData(p);

onMounted(() => {
  loadData();
});
</script>