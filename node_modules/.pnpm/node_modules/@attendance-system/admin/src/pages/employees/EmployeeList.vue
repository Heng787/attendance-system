<template>
    <div>
        <!-- Header Section with High-Productivity Actions -->
        <div
            class="mb-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4"
        >
            <div>
                <h2 class="text-2xl font-bold text-gray-100">
                    Employee Management
                </h2>
                <p class="text-gray-400 text-sm mt-1">
                    Configure workforce directory credentials, roles, and
                    structural operations profiles
                </p>
            </div>

            <div class="flex items-center gap-3 w-full sm:w-auto">
                <button
                    @click="goToWorkingTime"
                    class="w-full sm:w-auto bg-gray-700 hover:bg-gray-600 text-white font-medium px-4 py-2 rounded-lg transition-colors shadow-md flex items-center justify-center gap-2 text-sm"
                >
                    <svg
                        class="w-5 h-5"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                    >
                        <path
                            stroke-linecap="round"
                            stroke-linejoin="round"
                            stroke-width="2"
                            d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                        />
                    </svg>
                    Working Time
                </button>
                <button
                    @click="openCreateModal"
                    class="w-full sm:w-auto bg-indigo-600 hover:bg-indigo-700 text-white font-medium px-4 py-2 rounded-lg transition-colors shadow-md flex items-center justify-center gap-2 text-sm"
                >
                    <svg
                        class="w-5 h-5"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                    >
                        <path
                            stroke-linecap="round"
                            stroke-linejoin="round"
                            stroke-width="2"
                            d="M12 4v16m8-8H4"
                        />
                    </svg>
                    Add Employee
                </button>
            </div>
        </div>

        <!-- Live Performance Headcount Stats Grid -->
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
            <div class="bg-gray-800 border border-gray-700 p-4 rounded-xl">
                <p
                    class="text-xs font-semibold text-gray-400 uppercase tracking-wider"
                >
                    Active Staff
                </p>
                <p class="text-2xl font-bold mt-1 text-emerald-400">
                    {{ activeHeadcount }} Profiles
                </p>
            </div>
            <div class="bg-gray-800 border border-gray-700 p-4 rounded-xl">
                <p
                    class="text-xs font-semibold text-gray-400 uppercase tracking-wider"
                >
                    Total Directory Volume
                </p>
                <p class="text-2xl font-bold mt-1 text-indigo-400">
                    {{ employeesStore.pagination?.total || 0 }} Accounts
                </p>
            </div>
        </div>

        <!-- Active Filter Command Matrix -->
        <div
            class="bg-gray-800 border border-gray-700 rounded-xl p-4 mb-6 flex flex-col sm:flex-row gap-4"
        >
            <div class="flex-1">
                <label
                    class="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1"
                    >Search Employee</label
                >
                <input
                    v-model="filters.search"
                    @input="handleFilterChange"
                    type="text"
                    placeholder="Search by name or email..."
                    class="w-full bg-gray-900 border border-gray-700 rounded-lg px-3 py-2 text-sm text-gray-100 focus:outline-none focus:border-indigo-500"
                />
            </div>

            <div class="w-full sm:w-64">
                <label
                    class="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1"
                    >Department</label
                >
                <select
                    v-model="filters.department"
                    @change="handleFilterChange"
                    class="w-full bg-gray-900 border border-gray-700 rounded-lg px-3 py-2 text-sm text-gray-100 focus:outline-none focus:border-indigo-500"
                >
                    <option value="">All Departments</option>
                    <option
                        v-for="dept in uniqueDepartments"
                        :key="dept"
                        :value="dept"
                    >
                        {{ dept }}
                    </option>
                </select>
            </div>
        </div>

        <!-- Upgraded Data Grid Table Pipeline -->
        <DataTable
            title="Workforce Directory Pipeline"
            :columns="[
                { key: 'name', label: 'Employee Profile' },
                { key: 'email', label: 'Email Address' },
                { key: 'role', label: 'Access Level' },
                { key: 'department.name', label: 'Department Module' },
                { key: 'actions', label: 'Row Interventions' },
            ]"
            :data="employeesStore.employees"
            :loading="employeesStore.loading"
            :pagination="employeesStore.pagination"
            @page-change="changePage"
        >
            <!-- Modernized Profile Avatars Row Column -->
            <template #cell(name)="{ item }">
                <div class="flex items-center gap-3 py-0.5 text-left">
                    <div
                        class="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500/20 to-indigo-600/10 text-indigo-400 flex items-center justify-center font-bold text-xs border border-indigo-500/20"
                    >
                        {{ item.name?.substring(0, 2).toUpperCase() }}
                    </div>
                    <span class="font-semibold text-gray-200 block text-sm">{{
                        item.name
                    }}</span>
                </div>
            </template>

            <!-- Email Address Code Layout -->
            <template #cell(email)="{ value }">
                <span
                    class="font-mono text-xs text-gray-400 bg-gray-900/40 px-2 py-1 rounded border border-gray-700/30"
                >
                    {{ value }}
                </span>
            </template>

            <!-- Access Role Styling Normalizer -->
            <template #cell(role)="{ value }">
                <span
                    class="text-xs font-medium text-gray-300 capitalize bg-gray-900 px-2 py-0.5 rounded border border-gray-700"
                >
                    {{ value?.replace(/_/g, " ") }}
                </span>
            </template>

            <!-- Normalizing Department Strings -->
            <template #cell(department.name)="{ value }">
                <span class="text-sm font-medium text-gray-300 capitalize">
                    {{ value || "General Operations" }}
                </span>
            </template>

            <!-- Streamlined Administrative Actions Matrix Layout -->
            <template #cell(actions)="{ item }">
                <div class="flex items-center gap-2">
                    <button
                        @click="openEditModal(item)"
                        class="text-xs font-medium text-indigo-400 hover:text-indigo-300 px-2.5 py-1.5 bg-indigo-500/10 hover:bg-indigo-500/20 rounded transition-all border border-transparent hover:border-indigo-500/20"
                    >
                        Modify
                    </button>

                    <button
                        @click="confirmDelete(item)"
                        class="text-xs font-medium text-red-400 hover:text-red-300 px-2.5 py-1.5 bg-red-500/10 hover:bg-red-500/20 rounded transition-all border border-transparent hover:border-red-500/20"
                    >
                        Delete
                    </button>
                </div>
            </template>
        </DataTable>

        <!-- Confirmation Modal Drawer Layer -->
        <ConfirmModal
            :is-open="deleteModal.isOpen"
            title="Delete Employee Profile"
            :message="`Are you sure you want to permanently delete ${deleteModal.employee?.name}? This action cannot be undone and all associated records might be affected.`"
            confirm-text="Delete Permanently"
            variant="danger"
            :loading="deleteModal.loading"
            @close="deleteModal.isOpen = false"
            @confirm="handleDelete"
        />

        <!-- Dynamic Overlay Form Slider Card Component -->
        <EmployeeForm
            :is-open="formModal.isOpen"
            :employee="formModal.employee"
            @close="formModal.isOpen = false"
            @save="handleFormSave"
        />
    </div>
</template>

<script setup>
import { ref, onMounted, reactive, computed } from "vue";
import { useRouter } from "vue-router";
import { useEmployeesStore } from "../../stores/employees";
import DataTable from "../../components/DataTable.vue";
import StatusBadge from "../../components/StatusBadge.vue";
import ConfirmModal from "../../components/ConfirmModal.vue";
import EmployeeForm from "./EmployeeForm.vue";

const router = useRouter();
const employeesStore = useEmployeesStore();

// Advanced Filter States Re-configurations
const filters = reactive({
    search: "",
    department: "",
});

let debounceTimeout = null;

const deleteModal = ref({
    isOpen: false,
    employee: null,
    loading: false,
});

const formModal = ref({
    isOpen: false,
    employee: null,
});

const loadData = async (page = 1) => {
    await employeesStore.fetchEmployees({
        page,
        search: filters.search,
        department: filters.department,
    });
};

const changePage = (p) => loadData(p);

// Fire filters on input beat metrics with debounce constraints
const handleFilterChange = () => {
    clearTimeout(debounceTimeout);
    debounceTimeout = setTimeout(() => {
        loadData(1);
    }, 350);
};

const goToWorkingTime = () => {
    router.push("/employees/shifts");
};

const confirmDelete = (emp) => {
    deleteModal.value.employee = emp;
    deleteModal.value.isOpen = true;
};

const handleDelete = async () => {
    deleteModal.value.loading = true;
    try {
        await employeesStore.deleteEmployee(deleteModal.value.employee._id);
        deleteModal.value.isOpen = false;
        await loadData(employeesStore.pagination?.page || 1);
    } catch (error) {
        console.error("Profile deletion action failed:", error);
    } finally {
        deleteModal.value.loading = false;
    }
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
    loadData(employeesStore.pagination?.page || 1);
};

// Sub-level Headcount Metric Analytics Evaluators
const activeHeadcount = computed(() => {
    return (employeesStore.employees || []).filter((e) => e.isActive).length;
});

const uniqueDepartments = computed(() => {
    const list = (employeesStore.employees || [])
        .map((e) => e.department?.name)
        .filter(Boolean);
    return [...new Set(list)];
});

onMounted(() => {
    loadData();
});
</script>
