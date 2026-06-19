<script setup>
import { ref, onMounted, reactive } from "vue";
import { useEmployeesStore } from "../../stores/employees";
const employeesStore = useEmployeesStore();
const loading = ref(false);
onMounted(async () => {
  loading.value = true;
  try {
    await employeesStore.fetchEmployees();
    await employeesStore.fetchShifts();
  } catch (err) {
    alert(err.message || "Failed to load data");
  } finally {
    loading.value = false;
  }
});
const leaveReport = reactive({
  from: "",
  to: "",
  search: "",
});
</script>

<template><div>LeaveReport</div></template>
