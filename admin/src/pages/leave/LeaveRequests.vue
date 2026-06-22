<script setup>
import { ref, onMounted, reactive, computed } from "vue";
import { useLeaveStore } from "../../stores/leave";
import DataTable from "../../components/DataTable.vue";
import StatusBadge from "../../components/StatusBadge.vue";
import ConfirmModal from "../../components/ConfirmModal.vue";

const leaveStore = useLeaveStore();

// Track reactive filtration matrices
const filters = reactive({
    search: "",
    type: "",
    status: "PENDING", // Focus on pending workload entries by default
});

let debounceTimeout = null;

const modal = ref({
    isOpen: false,
    request: null,
    action: null,
    loading: false,
});

// Holds the admin's typed rejection reason — cleared on every modal close
const rejectNote = ref("");

const loadData = async (page = 1) => {
    try {
        await leaveStore.fetchRequests({
            page,
            search: filters.search,
            type: filters.type,
            status: filters.status,
        });
    } catch (error) {
        console.error("Failed to load requests pipeline:", error);
    }
};

const changePage = (p) => loadData(p);

// Fire filtration processing inputs on slight bounce timer delay spacing
const handleFilterChange = () => {
    clearTimeout(debounceTimeout);
    debounceTimeout = setTimeout(() => {
        loadData(1);
    }, 350);
};

const openReviewModal = (req, action) => {
    modal.value.request = req;
    modal.value.action = action;
    modal.value.isOpen = true;
};

// Safeguard check functionality to alert managers to team shortfalls instantly
const checkCalendarOverlap = (request) => {
    const deptName =
        request.employeeId?.department?.name || "General Operations";
    const reqStart = new Date(request.startDate).getTime();
    const reqEnd = new Date(request.endDate).getTime();

    // Evaluate matching concurrent approved leaves inside active pool logs
    const overlappingStaff = (leaveStore.requests || [])
        .filter(
            (r) =>
                r._id !== request._id &&
                r.status === "APPROVED" &&
                r.employeeId?.department?.name === deptName &&
                new Date(r.startDate).getTime() <= reqEnd &&
                new Date(r.endDate).getTime() >= reqStart,
        )
        .map((r) => r.employeeId?.name || "Unknown coworker");

    if (overlappingStaff.length > 0) {
        alert(
            `⚠️ Scheduling Conflict Alert!\n\nThe following team members from [${deptName}] are already approved to be away during this period:\n• ${overlappingStaff.join("\n• ")}`,
        );
    } else {
        alert(
            `✅ Operational Scheduling Clear!\n\nNo concurrent approved absences detected in the [${deptName}] division for these dates.`,
        );
    }
};

const submitReview = async () => {
    modal.value.loading = true;
    try {
        if (modal.value.action === "APPROVE") {
            await leaveStore.approve(
                modal.value.request._id,
                "Authorized by corporate dashboard admin panel",
            );
        } else {
            await leaveStore.reject(
                modal.value.request._id,
                rejectNote.value.trim() || "Rejected by administration",
            );
        }
        rejectNote.value = "";
        modal.value.isOpen = false;
        await loadData(leaveStore.pagination?.page || 1);
    } catch (error) {
        console.error(
            `Failed executing ${modal.value.action} call operation directly:`,
            error,
        );
    } finally {
        modal.value.loading = false;
    }
};

// Computational Analytics Metrics Calculators
const pendingCount = computed(() => {
    return (leaveStore.requests || []).filter((r) => r.status === "PENDING")
        .length;
});

const activeAbsencesCount = computed(() => {
    const rightNow = Date.now();
    return (leaveStore.requests || []).filter(
        (r) =>
            r.status === "APPROVED" &&
            new Date(r.startDate).getTime() <= rightNow &&
            new Date(r.endDate).getTime() >= rightNow,
    ).length;
});

const longLeaveCount = computed(() => {
    return (leaveStore.requests || []).filter(
        (r) => r.status === "PENDING" && (r.totalDays || 0) >= 5,
    ).length;
});

onMounted(() => {
    loadData();
});
</script>
<template>
    <div>
        <!-- Header Section -->
        <div class="mb-6">
            <h2 class="text-2xl font-bold text-gray-100">
                Leave Requests Pipeline
            </h2>
            <p class="text-gray-400 text-sm mt-1">
                Audit employee absences, verify team scheduling block overlaps,
                and handle allocations
            </p>
        </div>

        <!-- Live Headcount Operational Analytics Panel -->
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
            <div
                class="bg-gray-800 border border-gray-700 p-4 rounded-xl flex items-center justify-between"
            >
                <div>
                    <p
                        class="text-xs font-semibold text-gray-400 uppercase tracking-wider"
                    >
                        Awaiting Evaluation
                    </p>
                    <p class="text-2xl font-bold mt-1 text-amber-400">
                        {{ pendingCount }} Requests
                    </p>
                </div>
                <div
                    class="p-2 bg-amber-500/10 text-amber-400 border border-amber-500/20 rounded-lg text-sm"
                >
                    ⏳
                </div>
            </div>

            <div
                class="bg-gray-800 border border-gray-700 p-4 rounded-xl flex items-center justify-between"
            >
                <div>
                    <p
                        class="text-xs font-semibold text-gray-400 uppercase tracking-wider"
                    >
                        Currently Out Today
                    </p>
                    <p class="text-2xl font-bold mt-1 text-indigo-400">
                        {{ activeAbsencesCount }} Staff Members
                    </p>
                </div>
                <div
                    class="p-2 bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 rounded-lg text-sm"
                >
                    🏖️
                </div>
            </div>

            <div
                class="bg-gray-800 border border-gray-700 p-4 rounded-xl flex items-center justify-between"
            >
                <div>
                    <p
                        class="text-xs font-semibold text-gray-400 uppercase tracking-wider"
                    >
                        Long Absences Alert (≥5 Days)
                    </p>
                    <p
                        class="text-2xl font-bold mt-1"
                        :class="
                            longLeaveCount > 0
                                ? 'text-rose-400'
                                : 'text-gray-400'
                        "
                    >
                        {{ longLeaveCount }} Flagged
                    </p>
                </div>
                <div
                    class="p-2 bg-rose-500/10 text-rose-400 border border-rose-500/20 rounded-lg text-sm"
                >
                    ⚠️
                </div>
            </div>
        </div>

        <!-- Active Filter Toolbelt Panel Deck -->
        <div
            class="bg-gray-800 border border-gray-700 rounded-xl p-4 mb-6 grid grid-cols-1 sm:grid-cols-3 gap-4"
        >
            <!-- Search Employee Query -->
            <div>
                <label
                    class="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1"
                    >Search Employee</label
                >
                <input
                    v-model="filters.search"
                    @input="handleFilterChange"
                    type="text"
                    placeholder="Filter name..."
                    class="w-full bg-gray-900 border border-gray-700 rounded-lg px-3 py-2 text-sm text-gray-100 focus:outline-none focus:border-indigo-500"
                />
            </div>

            <!-- Filter Queue Type -->
            <div>
                <label
                    class="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1"
                    >Leave Category</label
                >
                <select
                    v-model="filters.type"
                    @change="handleFilterChange"
                    class="w-full bg-gray-900 border border-gray-700 rounded-lg px-3 py-2 text-sm text-gray-100 focus:outline-none focus:border-indigo-500"
                >
                    <option value="">All Categories</option>
                    <option value="ANNUAL">Annual Leave</option>
                    <option value="PERSONAL">Personal Reasons</option>
                    <option value="NON_PERSONAL">Non-Personal Reasons</option>
                </select>
            </div>

            <!-- Workflow Pipeline Status Selector -->
            <div>
                <label
                    class="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1"
                    >Pipeline Status</label
                >
                <select
                    v-model="filters.status"
                    @change="handleFilterChange"
                    class="w-full bg-gray-900 border border-gray-700 rounded-lg px-3 py-2 text-sm text-gray-100 focus:outline-none focus:border-indigo-500"
                >
                    <option value="">All Status History</option>
                    <option value="PENDING">Pending Approval</option>
                    <option value="APPROVED">Approved Records</option>
                    <option value="REJECTED">Rejected Records</option>
                </select>
            </div>
        </div>

        <!-- Upgraded Core Data Table -->
        <DataTable
            title="Leave Evaluation Matrix"
            :columns="[
                { key: 'createdAt', label: 'Submitted Date' },
                { key: 'employeeId.name', label: 'Employee Profile' },
                { key: 'type', label: 'Category' },
                { key: 'startDate', label: 'Requested Timeframe' },
                { key: 'totalDays', label: 'Volume' },
                { key: 'status', label: 'Current State' },
                { key: 'actions', label: 'Row Interventions' },
            ]"
            :data="leaveStore.requests"
            :loading="leaveStore.loading"
            :pagination="leaveStore.pagination"
            @page-change="changePage"
        >
            <!-- Date Formatting Layer -->
            <template #cell(createdAt)="{ value }">
                <span class="text-xs font-mono text-gray-400">
                    {{
                        value
                            ? new Date(value).toLocaleDateString([], {
                                  month: "short",
                                  day: "numeric",
                                  year: "numeric",
                              })
                            : ""
                    }}
                </span>
            </template>

            <!-- Employee Department / Name Profiler -->
            <template #cell(employeeId.name)="{ item }">
                <div class="text-left">
                    <span class="font-semibold text-gray-200 block">{{
                        item.employeeId?.name || "Unknown Staff"
                    }}</span>
                    <span
                        class="text-[10px] uppercase font-bold tracking-wider text-gray-500"
                    >
                        {{
                            item.employeeId?.department?.name ||
                            "General Operations"
                        }}
                    </span>
                </div>
            </template>

            <!-- Category Badges Styling Normalizer -->
            <template #cell(type)="{ value }">
                <span
                    class="text-xs font-medium text-gray-300 capitalize bg-gray-900/40 px-2 py-0.5 rounded border border-gray-700/60"
                >
                    {{ value?.replace(/_/g, " ") }}
                </span>
            </template>

            <!-- Interactive Scheduling Timeframe Range Blocks -->
            <template #cell(startDate)="{ item }">
                <div class="flex flex-col text-left">
                    <span class="text-sm font-medium text-gray-300">
                        {{
                            new Date(item.startDate).toLocaleDateString([], {
                                month: "short",
                                day: "numeric",
                            })
                        }}
                        –
                        {{
                            new Date(item.endDate).toLocaleDateString([], {
                                month: "short",
                                day: "numeric",
                                year: "numeric",
                            })
                        }}
                    </span>
                    <!-- Conflict Alert Scanner Component Link shortcut -->
                    <button
                        @click="checkCalendarOverlap(item)"
                        class="text-[10px] text-indigo-400 hover:text-indigo-300 font-semibold mt-0.5 text-left flex items-center gap-1 transition-colors"
                    >
                        🔍 Scan Dept Overlaps
                    </button>
                </div>
            </template>

            <!-- Dynamic Shift Duration Badge Highlighter -->
            <template #cell(totalDays)="{ value }">
                <span
                    class="font-bold px-2 py-0.5 rounded text-xs font-mono border"
                    :class="
                        value >= 5
                            ? 'bg-rose-500/10 text-rose-400 border-rose-500/20'
                            : 'bg-gray-900 text-gray-300 border-gray-700'
                    "
                >
                    {{ value }} days
                </span>
            </template>

            <template #cell(status)="{ value }">
                <StatusBadge :status="value" />
            </template>

            <!-- Upgraded Operational Action Interventions Matrix -->
            <template #cell(actions)="{ item }">
                <div
                    v-if="item.status === 'PENDING'"
                    class="flex items-center gap-1.5"
                >
                    <button
                        @click="openReviewModal(item, 'APPROVE')"
                        class="text-emerald-400 hover:text-emerald-300 px-2.5 py-1.5 bg-emerald-500/10 hover:bg-emerald-500/20 rounded transition-all font-semibold text-xs border border-transparent hover:border-emerald-500/20"
                        title="Approve Request"
                    >
                        Approve
                    </button>

                    <button
                        @click="openReviewModal(item, 'REJECT')"
                        class="text-red-400 hover:text-red-300 px-2.5 py-1.5 bg-red-500/10 hover:bg-red-500/20 rounded transition-all font-semibold text-xs border border-transparent hover:border-red-500/20"
                        title="Reject Request"
                    >
                        Reject
                    </button>
                </div>
                <span
                    v-else
                    class="text-xs text-gray-500 font-medium italic flex items-center gap-1"
                >
                    ✓ Handled
                </span>
            </template>
        </DataTable>

        <!-- Interactive Confirm Action Modal Backdrop slider -->
        <ConfirmModal
            :is-open="modal.isOpen"
            :title="
                modal.action === 'APPROVE'
                    ? 'Confirm Leave Approval'
                    : 'Decline Leave Request'
            "
            :message="`Are you sure you want to proceed with the action authorization to ${modal.action?.toLowerCase()} this ${modal.request?.totalDays}-day absence request for ${modal.request?.employeeId?.name || 'this employee'}?`"
            :confirm-text="
                modal.action === 'APPROVE'
                    ? 'Approve and Authorize'
                    : 'Confirm Rejection'
            "
            :is-danger="modal.action === 'REJECT'"
            :loading="modal.loading"
            @close="
                modal.isOpen = false;
                rejectNote = '';
            "
            @confirm="submitReview"
        >
            <!-- Rejection reason field — only shown when rejecting -->
            <template v-if="modal.action === 'REJECT'">
                <label
                    class="block text-xs font-semibold text-red-400 uppercase tracking-wider mb-1.5"
                >
                    Rejection Reason
                    <span class="text-gray-500 normal-case font-normal ml-1"
                        >(optional)</span
                    >
                </label>
                <textarea
                    v-model="rejectNote"
                    rows="3"
                    maxlength="300"
                    placeholder="Briefly explain why this request is being declined..."
                    class="w-full bg-gray-900 border border-red-500/30 focus:border-red-500 rounded-lg px-3 py-2 text-sm text-gray-100 placeholder-gray-600 resize-none focus:outline-none transition-colors"
                ></textarea>
                <p class="text-right text-xs text-gray-600 mt-1">
                    {{ rejectNote.length }} / 300
                </p>
            </template>
        </ConfirmModal>
    </div>
</template>
