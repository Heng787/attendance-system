<script setup>
import { ref, computed, watch } from "vue";
import { useEmployeesStore } from "../../stores/employees";

const props = defineProps({
    isOpen: Boolean,
    employee: Object,
});

const emit = defineEmits(["close", "save"]);

const employeesStore = useEmployeesStore();

const isEdit = computed(() => !!props.employee);

const form = ref({
    name: "",
    email: "",
    password: "",
    phone: "",
    role: "EMPLOYEE",
    department: "",
    shifts: [],
    geofenceZones: [],
});

const errors = ref({
    name: "",
    email: "",
    password: "",
    phone: "",
});

const isSubmitting = ref(false);
const apiError = ref("");
const showPassword = ref(false);

// Initials for the avatar badge, e.g. "Heng Sok" -> "HS", "Heng" -> "H"
const initials = computed(() => {
    const source = isEdit.value ? props.employee?.name : form.value.name;
    if (!source) return isEdit.value ? "?" : "+";
    return source
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase())
        .join("");
});

const resetForm = () => {
    form.value = {
        name: "",
        email: "",
        password: "",
        phone: "",
        role: "EMPLOYEE",
        department: "",
        shifts: [],
        geofenceZones: [],
    };
    errors.value = {
        name: "",
        email: "",
        password: "",
        phone: "",
    };
    apiError.value = "";
    showPassword.value = false;
};

const toggleShift = (id) => {
    const index = form.value.shifts.indexOf(id);
    if (index === -1) {
        form.value.shifts.push(id);
    } else {
        form.value.shifts.splice(index, 1);
    }
};

const toggleGeofence = (id) => {
    const index = form.value.geofenceZones.indexOf(id);
    if (index === -1) {
        form.value.geofenceZones.push(id);
    } else {
        form.value.geofenceZones.splice(index, 1);
    }
};

// Open and populate modal fields
watch(
    () => props.isOpen,
    (newVal) => {
        if (newVal) {
            resetForm();
            employeesStore.fetchDepartments();
            employeesStore.fetchShifts();
            employeesStore.fetchGeofences();

            if (props.employee) {
                form.value.name = props.employee.name || "";
                form.value.email = props.employee.email || "";
                form.value.phone = props.employee.phone || "";
                form.value.role = props.employee.role || "EMPLOYEE";
                form.value.department =
                    props.employee.department?._id ||
                    props.employee.department ||
                    "";
                form.value.shifts = (props.employee.shifts || []).map(
                    (s) => s._id || s,
                );
                form.value.geofenceZones = (
                    props.employee.geofenceZones || []
                ).map((g) => g._id || g);
                form.value.password = "";
            }
        }
    },
);

const validateForm = () => {
    let valid = true;
    errors.value = { name: "", email: "", password: "", phone: "" };

    if (form.value.name.trim().length < 2) {
        errors.value.name = "Name must be at least 2 characters";
        valid = false;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(form.value.email)) {
        errors.value.email = "Please enter a valid email address";
        valid = false;
    }

    if (
        !isEdit.value &&
        (!form.value.password || form.value.password.length < 6)
    ) {
        errors.value.password = "Password must be at least 6 characters";
        valid = false;
    } else if (
        isEdit.value &&
        form.value.password &&
        form.value.password.length < 6
    ) {
        errors.value.password = "Password must be at least 6 characters";
        valid = false;
    }

    return valid;
};

const handleSubmit = async () => {
    if (!validateForm()) return;

    const payload = {
        name: form.value.name.trim(),
        email: form.value.email.trim(),
        phone: form.value.phone.trim() || null,
        role: form.value.role,
        department: form.value.department || null,
        shifts: form.value.shifts,
        geofenceZones: form.value.geofenceZones,
    };

    if (form.value.password) {
        payload.password = form.value.password;
    }

    try {
        isSubmitting.value = true;
        apiError.value = "";

        if (isEdit.value) {
            await employeesStore.updateEmployee(props.employee._id, payload);
        } else {
            await employeesStore.createEmployee(payload);
        }

        emit("save");
    } catch (err) {
        console.error("Save employee failed:", err);
        apiError.value =
            err.message || "An error occurred while saving the employee.";

        if (err.errors && Array.isArray(err.errors)) {
            err.errors.forEach((e) => {
                if (errors.value[e.field] !== undefined) {
                    errors.value[e.field] = e.message;
                }
            });
        }
    } finally {
        isSubmitting.value = false;
    }
};

const close = () => {
    if (!isSubmitting.value) {
        emit("close");
    }
};
</script>
<template>
    <transition name="fade">
        <div
            v-if="isOpen"
            class="fixed inset-0 z-50 flex items-center justify-center p-4"
        >
            <!-- Backdrop overlay -->
            <div
                class="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
                @click="close"
            ></div>

            <!-- Form Card -->
            <div
                class="relative glass-card w-full max-w-2xl transform transition-all shadow-2xl overflow-y-auto max-h-[90vh] flex flex-col"
            >
                <!-- Header -->
                <div
                    class="mb-6 flex justify-between items-start pb-4 border-b border-gray-700/50"
                >
                    <div class="flex items-center gap-3">
                        <div
                            class="w-10 h-10 shrink-0 rounded-full bg-indigo-500/15 text-indigo-300 flex items-center justify-center text-sm font-semibold"
                        >
                            {{ initials }}
                        </div>
                        <div>
                            <h3 class="text-xl font-bold text-gray-100">
                                {{
                                    isEdit
                                        ? "Edit Employee"
                                        : "Add New Employee"
                                }}
                            </h3>
                            <p class="text-gray-400 text-sm mt-1">
                                {{
                                    isEdit
                                        ? "Update details for " + employee.name
                                        : "Create a new user account and workforce record."
                                }}
                            </p>
                        </div>
                    </div>
                    <button
                        @click="close"
                        type="button"
                        aria-label="Close"
                        class="text-gray-400 hover:text-gray-200 transition-colors shrink-0"
                    >
                        <svg
                            class="w-6 h-6"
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

                <!-- Error Notification -->
                <div
                    v-if="apiError"
                    class="mb-6 p-4 bg-red-500/10 border border-red-500/30 rounded-xl text-red-400 text-sm flex gap-3 items-start"
                >
                    <svg
                        class="w-5 h-5 shrink-0"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                    >
                        <path
                            stroke-linecap="round"
                            stroke-linejoin="round"
                            stroke-width="2"
                            d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                        />
                    </svg>
                    <div>{{ apiError }}</div>
                </div>

                <!-- Form fields -->
                <form @submit.prevent="handleSubmit" class="space-y-6">
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <!-- Full Name -->
                        <div class="flex flex-col gap-1.5">
                            <label
                                for="name"
                                class="text-sm font-medium text-gray-300"
                                >Full Name
                                <span class="text-red-400">*</span></label
                            >
                            <input
                                id="name"
                                v-model="form.name"
                                type="text"
                                placeholder="Enter full name"
                                required
                                class="glass-input w-full"
                                :class="{ 'border-red-500/50': errors.name }"
                            />
                            <p
                                v-if="errors.name"
                                class="text-red-400 text-xs mt-0.5"
                            >
                                {{ errors.name }}
                            </p>
                        </div>

                        <!-- Email -->
                        <div class="flex flex-col gap-1.5">
                            <label
                                for="email"
                                class="text-sm font-medium text-gray-300"
                                >Email Address
                                <span class="text-red-400">*</span></label
                            >
                            <input
                                id="email"
                                v-model="form.email"
                                type="email"
                                placeholder="email@company.com"
                                required
                                class="glass-input w-full"
                                :class="{ 'border-red-500/50': errors.email }"
                            />
                            <p
                                v-if="errors.email"
                                class="text-red-400 text-xs mt-0.5"
                            >
                                {{ errors.email }}
                            </p>
                        </div>

                        <!-- Password -->
                        <div class="flex flex-col gap-1.5">
                            <label
                                for="password"
                                class="text-sm font-medium text-gray-300"
                            >
                                Password
                                <span v-if="!isEdit" class="text-red-400"
                                    >*</span
                                >
                            </label>
                            <div class="relative">
                                <input
                                    id="password"
                                    v-model="form.password"
                                    :type="showPassword ? 'text' : 'password'"
                                    placeholder="••••••••"
                                    :required="!isEdit"
                                    class="glass-input w-full pr-10"
                                    :class="{
                                        'border-red-500/50': errors.password,
                                    }"
                                />
                                <button
                                    type="button"
                                    @click="showPassword = !showPassword"
                                    :aria-label="
                                        showPassword
                                            ? 'Hide password'
                                            : 'Show password'
                                    "
                                    class="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300 transition-colors"
                                >
                                    <svg
                                        v-if="showPassword"
                                        class="w-4 h-4"
                                        fill="none"
                                        viewBox="0 0 24 24"
                                        stroke="currentColor"
                                    >
                                        <path
                                            stroke-linecap="round"
                                            stroke-linejoin="round"
                                            stroke-width="2"
                                            d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.243M9.878 9.878L3 3m6.878 6.878L21 21"
                                        />
                                    </svg>
                                    <svg
                                        v-else
                                        class="w-4 h-4"
                                        fill="none"
                                        viewBox="0 0 24 24"
                                        stroke="currentColor"
                                    >
                                        <path
                                            stroke-linecap="round"
                                            stroke-linejoin="round"
                                            stroke-width="2"
                                            d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                                        />
                                        <path
                                            stroke-linecap="round"
                                            stroke-linejoin="round"
                                            stroke-width="2"
                                            d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                                        />
                                    </svg>
                                </button>
                            </div>
                            <p class="text-gray-500 text-xs">
                                {{
                                    isEdit
                                        ? "Leave blank to keep existing password. Min 6 characters."
                                        : "Min 6 characters."
                                }}
                            </p>
                            <p
                                v-if="errors.password"
                                class="text-red-400 text-xs mt-0.5"
                            >
                                {{ errors.password }}
                            </p>
                        </div>

                        <!-- Phone -->
                        <div class="flex flex-col gap-1.5">
                            <label
                                for="phone"
                                class="text-sm font-medium text-gray-300"
                                >Phone Number</label
                            >
                            <input
                                id="phone"
                                v-model="form.phone"
                                type="text"
                                placeholder="+855 12 345 678"
                                class="glass-input w-full"
                                :class="{ 'border-red-500/50': errors.phone }"
                            />
                            <p
                                v-if="errors.phone"
                                class="text-red-400 text-xs mt-0.5"
                            >
                                {{ errors.phone }}
                            </p>
                        </div>

                        <!-- Role Selection -->
                        <div class="flex flex-col gap-1.5">
                            <label
                                for="role"
                                class="text-sm font-medium text-gray-300"
                                >System Role
                                <span class="text-red-400">*</span></label
                            >
                            <select
                                id="role"
                                v-model="form.role"
                                required
                                class="glass-input w-full bg-slate-900"
                            >
                                <option value="EMPLOYEE">Employee</option>
                                <option value="MANAGER">Manager</option>
                                <option value="HR">HR Specialist</option>
                                <option value="SUPER_ADMIN">Super Admin</option>
                            </select>
                        </div>

                        <!-- Department Selection -->
                        <div class="flex flex-col gap-1.5">
                            <label
                                for="department"
                                class="text-sm font-medium text-gray-300"
                                >Department</label
                            >
                            <select
                                id="department"
                                v-model="form.department"
                                class="glass-input w-full bg-slate-900"
                            >
                                <option value="">None / Unassigned</option>
                                <option
                                    v-for="dept in employeesStore.departments"
                                    :key="dept._id"
                                    :value="dept._id"
                                >
                                    {{ dept.name }}
                                </option>
                            </select>
                        </div>

                        <!-- Shift Selection -->
                        <div class="flex flex-col gap-1.5 md:col-span-2">
                            <label class="text-sm font-medium text-gray-300"
                                >Work Shifts</label
                            >
                            <div class="flex flex-wrap gap-2 mt-1">
                                <button
                                    v-for="s in employeesStore.shifts"
                                    :key="s._id"
                                    type="button"
                                    class="flex items-center gap-1.5 pl-3 pr-3 py-1.5 rounded-full border text-xs transition-colors cursor-pointer"
                                    :class="
                                        form.shifts.includes(s._id)
                                            ? 'border-indigo-500/60 bg-indigo-500/15 text-indigo-200'
                                            : 'border-gray-700/50 bg-slate-900/50 text-gray-300 hover:bg-slate-800/50'
                                    "
                                    @click="toggleShift(s._id)"
                                >
                                    <svg
                                        v-if="form.shifts.includes(s._id)"
                                        class="w-3.5 h-3.5 shrink-0"
                                        fill="none"
                                        viewBox="0 0 24 24"
                                        stroke="currentColor"
                                    >
                                        <path
                                            stroke-linecap="round"
                                            stroke-linejoin="round"
                                            stroke-width="2.5"
                                            d="M5 13l4 4L19 7"
                                        />
                                    </svg>
                                    <span class="font-medium">{{
                                        s.name
                                    }}</span>
                                    <span
                                        class="text-[11px]"
                                        :class="
                                            form.shifts.includes(s._id)
                                                ? 'text-indigo-300/80'
                                                : 'text-gray-500'
                                        "
                                        >{{ s.startTime }}–{{ s.endTime }}</span
                                    >
                                </button>
                                <p
                                    v-if="!employeesStore.shifts.length"
                                    class="text-xs text-gray-500"
                                >
                                    No shifts available.
                                </p>
                            </div>
                        </div>

                        <!-- Geofence Selection -->
                        <div class="flex flex-col gap-1.5 md:col-span-2">
                            <label class="text-sm font-medium text-gray-300"
                                >Assigned Geofence Zones</label
                            >
                            <div class="flex flex-wrap gap-2 mt-1">
                                <button
                                    v-for="g in employeesStore.geofences"
                                    :key="g._id"
                                    type="button"
                                    class="flex items-center gap-1.5 pl-3 pr-3 py-1.5 rounded-full border text-xs transition-colors cursor-pointer"
                                    :class="
                                        form.geofenceZones.includes(g._id)
                                            ? 'border-indigo-500/60 bg-indigo-500/15 text-indigo-200'
                                            : 'border-gray-700/50 bg-slate-900/50 text-gray-300 hover:bg-slate-800/50'
                                    "
                                    @click="toggleGeofence(g._id)"
                                >
                                    <svg
                                        v-if="
                                            form.geofenceZones.includes(g._id)
                                        "
                                        class="w-3.5 h-3.5 shrink-0"
                                        fill="none"
                                        viewBox="0 0 24 24"
                                        stroke="currentColor"
                                    >
                                        <path
                                            stroke-linecap="round"
                                            stroke-linejoin="round"
                                            stroke-width="2.5"
                                            d="M5 13l4 4L19 7"
                                        />
                                    </svg>
                                    <span class="font-medium">{{
                                        g.name
                                    }}</span>
                                    <span
                                        class="text-[11px]"
                                        :class="
                                            form.geofenceZones.includes(g._id)
                                                ? 'text-indigo-300/80'
                                                : 'text-gray-500'
                                        "
                                        >{{ g.radiusMeters }}m</span
                                    >
                                </button>
                                <p
                                    v-if="!employeesStore.geofences.length"
                                    class="text-xs text-gray-500"
                                >
                                    No geofence zones available.
                                </p>
                            </div>
                        </div>
                    </div>

                    <!-- Buttons -->
                    <div
                        class="flex justify-end gap-3 mt-8 pt-4 border-t border-gray-700/50"
                    >
                        <button
                            type="button"
                            @click="close"
                            class="btn-secondary"
                            :disabled="isSubmitting"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            class="btn-primary flex items-center gap-2"
                            :disabled="isSubmitting"
                        >
                            <svg
                                v-if="isSubmitting"
                                class="animate-spin h-4 w-4"
                                xmlns="http://www.w3.org/2000/svg"
                                fill="none"
                                viewBox="0 0 24 24"
                            >
                                <circle
                                    class="opacity-25"
                                    cx="12"
                                    cy="12"
                                    r="10"
                                    stroke="currentColor"
                                    stroke-width="4"
                                ></circle>
                                <path
                                    class="opacity-75"
                                    fill="currentColor"
                                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                                ></path>
                            </svg>
                            {{ isEdit ? "Save Changes" : "Create Account" }}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    </transition>
</template>
