<script setup>
import { onMounted, computed, ref, reactive } from "vue";
import { useLeaveStore } from "../../stores/leave";

const leaveStore = useLeaveStore();

onMounted(() => leaveStore.fetchBalances());

// ─── Modal state ─────────────────────────────────────────────────────────────
const isModalOpen = ref(false);
const isSubmitting = ref(false);

const initialFormState = () => ({
    ANNUAL: null,
    PERSONAL: null,
    NON_PERSONAL: null,
});
const form = reactive(initialFormState());

const closeModal = () => {
    isModalOpen.value = false;
    Object.assign(form, initialFormState());
};

const submitAllocation = async () => {
    isSubmitting.value = true;
    try {
        await leaveStore.allocateBulkGlobally({ ...form });
        closeModal();
    } catch (error) {
        console.error("Bulk allocation failed:", error);
    } finally {
        isSubmitting.value = false;
    }
};

// ─── Accordion state ──────────────────────────────────────────────────────────
// Spread into a new object on each toggle so Vue detects the change reactively.
const expandedEmployees = ref({});

const toggleEmployee = (empId) => {
    expandedEmployees.value = {
        ...expandedEmployees.value,
        [empId]: !expandedEmployees.value[empId],
    };
};

// ─── Data grouping ────────────────────────────────────────────────────────────
// Transform the flat balances array into one entry per employee.
const groupedByEmployee = computed(() => {
    const map = {};
    for (const balance of leaveStore.balances ?? []) {
        const empId =
            balance.employeeId?._id ?? balance.employeeId ?? "unknown";
        const empName = balance.employeeId?.name ?? "Unknown";
        if (!map[empId]) {
            map[empId] = { id: empId, name: empName, balances: [] };
        }
        map[empId].balances.push(balance);
    }
    return Object.values(map);
});

// ─── Summary card totals ──────────────────────────────────────────────────────
const getRemainingByType = (type) =>
    leaveStore.balances
        ?.filter((b) => b.type === type)
        .reduce((sum, b) => sum + (b.remaining || 0), 0) ?? 0;

const totalAnnualRemaining = computed(() => getRemainingByType("ANNUAL"));
const totalPersonalRemaining = computed(() => getRemainingByType("PERSONAL"));
const totalNonPersonalRemaining = computed(() =>
    getRemainingByType("NON_PERSONAL"),
);

// ─── Leave type display config ────────────────────────────────────────────────
const typeConfig = {
    ANNUAL: {
        label: "Annual",
        textColor: "text-emerald-400",
        badgeBg: "bg-emerald-500/10",
        badgeBorder: "border-emerald-500/30",
        rowBg: "bg-emerald-500/5",
    },
    PERSONAL: {
        label: "Personal",
        textColor: "text-blue-400",
        badgeBg: "bg-blue-500/10",
        badgeBorder: "border-blue-500/30",
        rowBg: "bg-blue-500/5",
    },
    NON_PERSONAL: {
        label: "Non-Personal",
        textColor: "text-amber-400",
        badgeBg: "bg-amber-500/10",
        badgeBorder: "border-amber-500/30",
        rowBg: "bg-amber-500/5",
    },
};
</script>

<template>
    <div>
        <!-- ─── Page header ──────────────────────────────────────────────────────── -->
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

        <!-- ─── Allocate globally modal ─────────────────────────────────────────── -->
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
                    <button
                        @click="closeModal"
                        class="text-gray-400 hover:text-gray-200"
                    >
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
                            v-model.number="form.ANNUAL"
                            type="number"
                            min="0"
                            placeholder="0 days"
                            class="w-full bg-gray-900 border border-gray-700 rounded-lg px-3 py-2 text-gray-100 focus:outline-none focus:border-emerald-500"
                        />
                    </div>

                    <div
                        class="p-3 bg-gray-900/50 rounded-lg border border-blue-500/20"
                    >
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
                            v-model.number="form.PERSONAL"
                            type="number"
                            min="0"
                            placeholder="0 days"
                            class="w-full bg-gray-900 border border-gray-700 rounded-lg px-3 py-2 text-gray-100 focus:outline-none focus:border-blue-500"
                        />
                    </div>

                    <div
                        class="p-3 bg-gray-900/50 rounded-lg border border-amber-500/20"
                    >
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
                            v-model.number="form.NON_PERSONAL"
                            type="number"
                            min="0"
                            placeholder="0 days"
                            class="w-full bg-gray-900 border border-gray-700 rounded-lg px-3 py-2 text-gray-100 focus:outline-none focus:border-amber-500"
                        />
                    </div>

                    <div
                        class="flex justify-end gap-3 pt-4 border-t border-gray-700"
                    >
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
                            {{
                                isSubmitting
                                    ? "Allocating..."
                                    : "Apply Allocation"
                            }}
                        </button>
                    </div>
                </form>
            </div>
        </div>

        <!-- ─── Summary cards ───────────────────────────────────────────────────── -->
        <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div
                class="bg-gray-800 p-4 rounded-xl border border-gray-700 flex items-center justify-between"
            >
                <div>
                    <p class="text-sm text-gray-400 font-medium">
                        Annual Leave
                    </p>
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
                    <p class="text-sm text-gray-400 font-medium">
                        Personal Leave
                    </p>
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
                    <p class="text-sm text-gray-400 font-medium">
                        Non-Personal Leave
                    </p>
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

        <!-- ─── Employee accordion table ───────────────────────────────────────── -->
        <div class="glass-card overflow-hidden !p-0">
            <div
                class="p-4 border-b border-gray-800 bg-dark-800/30 flex items-center justify-between"
            >
                <h3 class="font-semibold text-gray-200">Employee Balances</h3>
                <span class="text-xs text-gray-500"
                    >Click an employee to view their leave breakdown</span
                >
            </div>

            <!-- Loading state -->
            <div v-if="leaveStore.loading" class="py-16 flex justify-center">
                <div
                    class="animate-spin w-6 h-6 border-2 border-indigo-500 border-t-transparent rounded-full"
                ></div>
            </div>

            <!-- Empty state -->
            <div
                v-else-if="groupedByEmployee.length === 0"
                class="py-16 text-center text-gray-500 text-sm"
            >
                No balance records found.
            </div>

            <!-- Accordion list -->
            <div v-else class="divide-y divide-gray-800/60">
                <div v-for="group in groupedByEmployee" :key="group.id">
                    <!-- ── Employee summary row (click to expand) ── -->
                    <button
                        type="button"
                        @click="toggleEmployee(group.id)"
                        class="w-full flex items-center gap-4 px-6 py-4 hover:bg-dark-800/40 transition-colors text-left group"
                    >
                        <!-- Avatar -->
                        <div
                            class="w-9 h-9 rounded-full bg-indigo-600 flex-shrink-0 flex items-center justify-center text-white text-sm font-bold select-none"
                        >
                            {{ group.name.charAt(0).toUpperCase() }}
                        </div>

                        <!-- Name -->
                        <span class="font-medium text-gray-200 w-36 shrink-0">{{
                            group.name
                        }}</span>

                        <!-- Leave type badges (quick-glance summary) -->
                        <div class="flex flex-wrap gap-2 flex-1 min-w-0">
                            <span
                                v-for="b in group.balances"
                                :key="b.type"
                                class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium border"
                                :class="[
                                    typeConfig[b.type]?.badgeBg,
                                    typeConfig[b.type]?.badgeBorder,
                                    typeConfig[b.type]?.textColor,
                                ]"
                            >
                                {{ typeConfig[b.type]?.label ?? b.type }}:
                                <strong>{{ b.remaining }}d</strong>
                            </span>
                        </div>

                        <!-- Chevron -->
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            class="h-4 w-4 text-gray-400 flex-shrink-0 transition-transform duration-200"
                            :class="{
                                'rotate-180': expandedEmployees[group.id],
                            }"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                        >
                            <path
                                stroke-linecap="round"
                                stroke-linejoin="round"
                                stroke-width="2"
                                d="M19 9l-7 7-7-7"
                            />
                        </svg>
                    </button>

                    <!-- ── Expanded leave breakdown ── -->
                    <div
                        v-if="expandedEmployees[group.id]"
                        class="border-t border-gray-800/60 animate-fade-in"
                    >
                        <table class="w-full text-sm">
                            <thead>
                                <tr
                                    class="text-xs text-gray-500 uppercase bg-gray-900/60"
                                >
                                    <th
                                        class="pl-16 pr-6 py-2 text-left font-semibold tracking-wider"
                                    >
                                        Leave Type
                                    </th>
                                    <th
                                        class="px-6 py-2 text-left font-semibold tracking-wider"
                                    >
                                        Allocated
                                    </th>
                                    <th
                                        class="px-6 py-2 text-left font-semibold tracking-wider"
                                    >
                                        Used
                                    </th>
                                    <th
                                        class="px-6 py-2 text-left font-semibold tracking-wider"
                                    >
                                        Remaining
                                    </th>
                                </tr>
                            </thead>
                            <tbody class="divide-y divide-gray-800/40">
                                <tr
                                    v-for="balance in group.balances"
                                    :key="balance._id"
                                    class="transition-colors"
                                    :class="typeConfig[balance.type]?.rowBg"
                                >
                                    <!-- Leave type label -->
                                    <td class="pl-16 pr-6 py-3">
                                        <span
                                            class="inline-flex items-center gap-1.5 font-medium text-xs px-2.5 py-1 rounded-md border"
                                            :class="[
                                                typeConfig[balance.type]
                                                    ?.badgeBg,
                                                typeConfig[balance.type]
                                                    ?.badgeBorder,
                                                typeConfig[balance.type]
                                                    ?.textColor,
                                            ]"
                                        >
                                            <span
                                                class="w-1.5 h-1.5 rounded-full bg-current"
                                            ></span>
                                            {{
                                                typeConfig[balance.type]
                                                    ?.label ?? balance.type
                                            }}
                                        </span>
                                    </td>

                                    <!-- Allocated -->
                                    <td class="px-6 py-3 text-gray-300">
                                        {{ balance.allocated }}
                                    </td>

                                    <!-- Used -->
                                    <td class="px-6 py-3 text-gray-400">
                                        {{
                                            balance.used > 0
                                                ? balance.used
                                                : "–"
                                        }}
                                    </td>

                                    <!-- Remaining -->
                                    <td class="px-6 py-3">
                                        <span
                                            class="font-bold"
                                            :class="
                                                balance.remaining > 0
                                                    ? 'text-emerald-400'
                                                    : 'text-red-400'
                                            "
                                        >
                                            {{ balance.remaining }} days
                                        </span>
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>

<style scoped>
.animate-spin-slow {
    animation: spin 8s linear infinite;
}
.animate-fade-in {
    animation: fadeIn 0.18s ease-out forwards;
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
        transform: translateY(-4px);
    }
    to {
        opacity: 1;
        transform: translateY(0);
    }
}
</style>
