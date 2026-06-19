<script setup>
import { ref, onMounted, reactive } from "vue";
import { useEmployeesStore } from "../../stores/employees";
import DataTable from "../../components/DataTable.vue";
import ConfirmModal from "../../components/ConfirmModal.vue";

const employeesStore = useEmployeesStore();
const loading = ref(false);

const modal = reactive({
    isOpen: false,
    isEdit: false,
    loading: false,
    id: null,
});

const form = reactive({
    name: "",
    startTime: "",
    endTime: "",
    gracePeriodMinutes: 15,
    days: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
});

const weekDays = [
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
    "Sunday",
];

const toggleDay = (day) => {
    const index = form.days.indexOf(day);
    if (index === -1) {
        form.days.push(day);
    } else {
        form.days.splice(index, 1);
    }
};

const deleteModal = reactive({
    isOpen: false,
    shift: null,
});

const openCreateModal = () => {
    modal.isEdit = false;
    modal.isOpen = true;
    form.name = "";
    form.startTime = "08:00";
    form.endTime = "17:00";
    form.gracePeriodMinutes = 15;
    form.days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];
};

const openEditModal = (shift) => {
    modal.isEdit = true;
    modal.isOpen = true;
    modal.id = shift._id;
    form.name = shift.name;
    form.startTime = shift.startTime;
    form.endTime = shift.endTime;
    form.gracePeriodMinutes = shift.gracePeriodMinutes;
    form.days = [...(shift.days || [])];
};

const handleSave = async () => {
    modal.loading = true;
    try {
        if (modal.isEdit) {
            await employeesStore.updateShift(modal.id, { ...form });
        } else {
            await employeesStore.createShift({ ...form });
        }
        modal.isOpen = false;
        await employeesStore.fetchShifts();
    } catch (err) {
        alert(err.message || "Failed to save shift");
    } finally {
        modal.loading = false;
    }
};

const confirmDelete = (shift) => {
    deleteModal.shift = shift;
    deleteModal.isOpen = true;
};

const handleDelete = async () => {
    try {
        await employeesStore.deleteShift(deleteModal.shift._id);
        deleteModal.isOpen = false;
        await employeesStore.fetchShifts();
    } catch (err) {
        alert(err.message || "Failed to delete shift");
    }
};

onMounted(() => {
    employeesStore.fetchShifts();
});
</script>

<template>
    <div>
        <div
            class="mb-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4"
        >
            <div>
                <h2 class="text-2xl font-bold text-gray-100">
                    Working Time (Shifts)
                </h2>
                <p class="text-gray-400 text-sm mt-1">
                    Manage workforce shifts and check-in/out schedules
                </p>
            </div>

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
                Add Shift
            </button>
        </div>

        <DataTable
            title="Defined Work Shifts"
            :columns="[
                { key: 'name', label: 'Shift Name' },
                { key: 'startTime', label: 'Start Time (HH:mm)' },
                { key: 'endTime', label: 'End Time (HH:mm)' },
                { key: 'gracePeriodMinutes', label: 'Grace Period (min)' },
                { key: 'actions', label: 'Actions' },
            ]"
            :data="employeesStore.shifts"
            :loading="loading"
        >
            <template #cell(startTime)="{ value }">
                <span class="font-mono text-indigo-400">{{ value }}</span>
            </template>
            <template #cell(endTime)="{ value }">
                <span class="font-mono text-indigo-400">{{ value }}</span>
            </template>
            <template #cell(actions)="{ item }">
                <div class="flex items-center gap-2">
                    <button
                        @click="openEditModal(item)"
                        class="text-xs font-medium text-indigo-400 hover:text-indigo-300 px-2.5 py-1.5 bg-indigo-500/10 hover:bg-indigo-500/20 rounded transition-all"
                    >
                        Edit
                    </button>
                    <button
                        @click="confirmDelete(item)"
                        class="text-xs font-medium text-red-400 hover:text-red-300 px-2.5 py-1.5 bg-red-500/10 hover:bg-red-500/20 rounded transition-all"
                    >
                        Delete
                    </button>
                </div>
            </template>
        </DataTable>

        <div
            v-if="modal.isOpen"
            class="fixed inset-0 z-50 flex items-center justify-center p-4"
        >
            <div
                class="absolute inset-0 bg-black/60 backdrop-blur-sm"
                @click="modal.isOpen = false"
            ></div>
            <div class="relative glass-card w-full max-w-md p-6">
                <h3 class="text-xl font-bold text-gray-100 mb-4">
                    {{ modal.isEdit ? "Edit Shift" : "New Shift" }}
                </h3>

                <form @submit.prevent="handleSave" class="space-y-4">
                    <div>
                        <label
                            class="block text-sm font-medium text-gray-300 mb-1"
                            >Shift Name</label
                        >
                        <input
                            v-model="form.name"
                            type="text"
                            placeholder="Morning Shift"
                            required
                            class="glass-input w-full"
                        />
                    </div>

                    <div class="grid grid-cols-2 gap-4">
                        <div>
                            <label
                                class="block text-sm font-medium text-gray-300 mb-1"
                                >Start Time</label
                            >
                            <input
                                v-model="form.startTime"
                                type="time"
                                required
                                class="glass-input w-full font-mono"
                            />
                        </div>
                        <div>
                            <label
                                class="block text-sm font-medium text-gray-300 mb-1"
                                >End Time</label
                            >
                            <input
                                v-model="form.endTime"
                                type="time"
                                required
                                class="glass-input w-full font-mono"
                            />
                        </div>
                    </div>

                    <div>
                        <label
                            class="block text-sm font-medium text-gray-300 mb-1"
                            >Grace Period (Minutes)</label
                        >
                        <input
                            v-model.number="form.gracePeriodMinutes"
                            type="number"
                            min="0"
                            class="glass-input w-full"
                        />
                    </div>

                    <div>
                        <label
                            class="block text-sm font-medium text-gray-300 mb-2"
                            >Work Days</label
                        >
                        <div class="flex flex-wrap gap-2">
                            <button
                                v-for="day in weekDays"
                                :key="day"
                                type="button"
                                @click="toggleDay(day)"
                                class="px-3 py-1.5 rounded-lg text-xs font-medium border transition-all"
                                :class="
                                    form.days.includes(day)
                                        ? 'bg-indigo-600/20 border-indigo-500 text-indigo-400'
                                        : 'bg-gray-800 border-gray-700 text-gray-400 hover:border-gray-600'
                                "
                            >
                                {{ day.substring(0, 3) }}
                            </button>
                        </div>
                    </div>

                    <div class="flex justify-end gap-3 mt-6">
                        <button
                            type="button"
                            @click="modal.isOpen = false"
                            class="btn-secondary"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            class="btn-primary"
                            :disabled="modal.loading"
                        >
                            {{ modal.isEdit ? "Update Shift" : "Create Shift" }}
                        </button>
                    </div>
                </form>
            </div>
        </div>

        <ConfirmModal
            :is-open="deleteModal.isOpen"
            title="Delete Shift"
            :message="`Are you sure you want to delete the shift '${deleteModal.shift?.name}'?`"
            confirm-text="Delete"
            variant="danger"
            @close="deleteModal.isOpen = false"
            @confirm="handleDelete"
        />
    </div>
</template>
