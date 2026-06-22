<script setup>
import { ref, computed, onMounted } from "vue";
import api from "../../api/client";
import StatusBadge from "../../components/StatusBadge.vue";
import ConfirmModal from "../../components/ConfirmModal.vue";
import GeofenceForm from "./GeofenceForm.vue";

// ─── State ────────────────────────────────────────────────────────────────────
const zones = ref([]);
const loading = ref(false);

const formModal = ref({ isOpen: false, zone: null });
const deleteModal = ref({ isOpen: false, zone: null, loading: false });
const qrModal = ref({ isOpen: false, zone: null });

// ─── Computed ─────────────────────────────────────────────────────────────────
const activeCount = computed(
    () => zones.value.filter((z) => z.isActive).length,
);

// ─── Map Preview URL ──────────────────────────────────────────────────────────
// Uses openstreetmap.org's static tile at zoom 16 — no API key needed
function staticMapUrl(zone) {
    const lat = zone.center.lat;
    const lng = zone.center.lng;
    const zoom = 16;
    // We build a URL to a single 600×200 tile image using the openstreetmap staticmap alternative
    return `https://staticmap.openstreetmap.de/staticmap.php?center=${lat},${lng}&zoom=${zoom}&size=600x200&markers=${lat},${lng},red`;
}

function onMapImgError(e) {
    // Fallback to a gradient placeholder if the static image fails
    e.target.style.display = "none";
    e.target.parentElement.style.background =
        "linear-gradient(135deg, #1e3a5f 0%, #0b1120 100%)";
}

// ─── Data Loading ─────────────────────────────────────────────────────────────
const loadData = async () => {
    loading.value = true;
    try {
        const res = await api.get("/geofence");
        zones.value = res.data;
    } catch (err) {
        console.error("Failed to load geofences:", err);
    } finally {
        loading.value = false;
    }
};

// ─── Modal Handlers ───────────────────────────────────────────────────────────
const openCreateModal = () => {
    formModal.value.zone = null;
    formModal.value.isOpen = true;
};

const openEditModal = (zone) => {
    formModal.value.zone = zone;
    formModal.value.isOpen = true;
};

const handleFormSave = () => {
    formModal.value.isOpen = false;
    loadData();
};

const confirmDelete = (zone) => {
    deleteModal.value.zone = zone;
    deleteModal.value.isOpen = true;
};

const handleDelete = async () => {
    try {
        deleteModal.value.loading = true;
        await api.delete(`/geofence/${deleteModal.value.zone._id}`);
        deleteModal.value.isOpen = false;
        loadData();
    } catch (err) {
        console.error("Failed to delete geofence:", err);
    } finally {
        deleteModal.value.loading = false;
    }
};

// ─── QR Code ────────────────────────────────────────────────────────────────────
const openQrModal = (zone) => {
    qrModal.value = { isOpen: true, zone };
};

/**
 * Builds the QR code image URL using the free qrserver.com API (no key needed).
 * Encodes a JSON payload so the mobile app can identify zone + verify token.
 */
function qrCodeUrl(zone) {
    if (!zone?.qrToken) return "";
    const payload = JSON.stringify({
        type: "GEOFENCE",
        id: zone._id,
        name: zone.name,
        token: zone.qrToken,
    });
    return `https://api.qrserver.com/v1/create-qr-code/?size=280x280&margin=10&data=${encodeURIComponent(payload)}`;
}

/**
 * Opens a minimal print window containing the QR code and zone details.
 * The page auto-triggers the browser print dialog then closes itself.
 */
function printQrCode(zone) {
    const url = qrCodeUrl(zone);
    const html = `<!DOCTYPE html>
<html>
<head>
  <title>QR Code – ${zone.name}</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: sans-serif; display: flex; flex-direction: column;
           align-items: center; justify-content: center; min-height: 100vh;
           padding: 32px; background: #fff; color: #111; }
    h1  { font-size: 22px; font-weight: 700; margin-bottom: 4px; }
    p   { font-size: 13px; color: #555; margin-bottom: 24px; }
    img { width: 280px; height: 280px; display: block; }
    .meta { margin-top: 20px; font-size: 12px; color: #777; text-align: center; line-height: 1.6; }
  </style>
</head>
<body>
  <h1>${zone.name}</h1>
  <p>${zone.siteName ? zone.siteName + " · " : ""}${zone.radiusMeters} m radius</p>
  <img src="${url}" alt="QR Code" onload="window.print(); window.close();" />
  <div class="meta">
    ${zone.center.lat.toFixed(5)}, ${zone.center.lng.toFixed(5)}<br/>
    Scan to check in at this location
  </div>
</body>
</html>`;
    const w = window.open("", "_blank", "width=480,height=600");
    w.document.write(html);
    w.document.close();
}

onMounted(loadData);
</script>
<template>
    <div>
        <!-- Page Header -->
        <div
            class="mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        >
            <div>
                <h2 class="text-2xl font-bold text-gray-100">Geofence Zones</h2>
                <p class="text-gray-400 text-sm mt-1">
                    Define physical boundaries where employees can clock in and
                    out.
                </p>
            </div>
            <button
                @click="openCreateModal"
                class="btn-primary flex items-center gap-2 self-start sm:self-auto"
            >
                <svg
                    class="w-4 h-4"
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
                Add Zone
            </button>
        </div>

        <!-- Stats bar -->
        <div class="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-8">
            <div class="glass-card !p-4">
                <p class="text-xs text-gray-500 uppercase tracking-wider">
                    Total Zones
                </p>
                <p class="text-3xl font-bold text-gray-100 mt-1">
                    {{ zones.length }}
                </p>
            </div>
            <div class="glass-card !p-4">
                <p class="text-xs text-gray-500 uppercase tracking-wider">
                    Active
                </p>
                <p class="text-3xl font-bold text-emerald-400 mt-1">
                    {{ activeCount }}
                </p>
            </div>
            <div class="glass-card !p-4 col-span-2 sm:col-span-1">
                <p class="text-xs text-gray-500 uppercase tracking-wider">
                    Inactive
                </p>
                <p class="text-3xl font-bold text-gray-500 mt-1">
                    {{ zones.length - activeCount }}
                </p>
            </div>
        </div>

        <!-- Loading skeletons -->
        <div
            v-if="loading"
            class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6"
        >
            <div
                v-for="i in 3"
                :key="i"
                class="glass-card animate-pulse space-y-4"
            >
                <div class="h-5 bg-gray-700/60 rounded-lg w-2/3"></div>
                <div class="h-40 bg-gray-700/40 rounded-xl"></div>
                <div class="h-4 bg-gray-700/60 rounded w-1/2"></div>
                <div class="h-4 bg-gray-700/40 rounded w-1/3"></div>
            </div>
        </div>

        <!-- Empty state -->
        <div
            v-else-if="!loading && zones.length === 0"
            class="flex flex-col items-center justify-center py-24 glass-card text-center"
        >
            <div
                class="w-20 h-20 rounded-full bg-primary-500/10 flex items-center justify-center mb-5"
            >
                <svg
                    class="w-10 h-10 text-primary-400"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                >
                    <path
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        stroke-width="1.5"
                        d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                    />
                    <path
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        stroke-width="1.5"
                        d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                    />
                </svg>
            </div>
            <h3 class="text-xl font-bold text-gray-200 mb-2">No zones yet</h3>
            <p class="text-gray-400 text-sm max-w-xs mb-6">
                Add your first geofence zone so employees can check in from the
                correct location.
            </p>
            <button
                @click="openCreateModal"
                class="btn-primary flex items-center gap-2"
            >
                <svg
                    class="w-4 h-4"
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
                Add First Zone
            </button>
        </div>

        <!-- Zone Cards Grid -->
        <div
            v-else
            class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6"
        >
            <div
                v-for="zone in zones"
                :key="zone._id"
                class="glass-card group flex flex-col gap-4 transition-all duration-300 hover:border-primary-500/30 hover:shadow-primary-500/10 hover:shadow-2xl"
            >
                <!-- Card Header -->
                <div class="flex justify-between items-start">
                    <div>
                        <h3
                            class="text-lg font-bold text-gray-100 group-hover:text-primary-300 transition-colors"
                        >
                            {{ zone.name }}
                        </h3>
                        <p class="text-sm text-gray-500 mt-0.5">
                            {{ zone.siteName || "—" }}
                        </p>
                    </div>
                    <StatusBadge
                        :status="zone.isActive ? 'ACTIVE' : 'INACTIVE'"
                    />
                </div>

                <!-- Mini Static Map Preview (OpenStreetMap image tile) -->
                <div
                    class="relative w-full h-44 rounded-xl overflow-hidden border border-gray-800"
                >
                    <img
                        :src="staticMapUrl(zone)"
                        alt="Zone map preview"
                        class="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                        loading="lazy"
                        @error="onMapImgError"
                    />
                    <!-- Overlay gradient -->
                    <div
                        class="absolute inset-0 bg-gradient-to-t from-dark-900/70 via-transparent to-transparent pointer-events-none"
                    ></div>
                    <!-- Coordinates pill at bottom -->
                    <div
                        class="absolute bottom-2 left-2 right-2 flex justify-between items-end"
                    >
                        <span
                            class="font-mono text-[11px] text-gray-100 bg-black/60 px-2 py-0.5 rounded-lg backdrop-blur-sm"
                        >
                            {{ zone.center.lat.toFixed(5) }},
                            {{ zone.center.lng.toFixed(5) }}
                        </span>
                        <span
                            class="text-[11px] text-emerald-300 bg-emerald-900/60 px-2 py-0.5 rounded-lg backdrop-blur-sm font-medium"
                        >
                            ⌀ {{ zone.radiusMeters }} m
                        </span>
                    </div>
                </div>

                <!-- Details row -->
                <div class="flex items-center gap-3 text-sm text-gray-400">
                    <div class="flex items-center gap-1.5">
                        <svg
                            class="w-4 h-4 text-primary-400/70"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                        >
                            <path
                                stroke-linecap="round"
                                stroke-linejoin="round"
                                stroke-width="2"
                                d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7"
                            />
                        </svg>
                        <span>{{ zone.radiusMeters }} meter radius</span>
                    </div>
                </div>

                <!-- Action Buttons -->
                <div
                    class="flex gap-2 mt-auto pt-4 border-t border-gray-700/40"
                >
                    <!-- QR Code -->
                    <button
                        @click="openQrModal(zone)"
                        :disabled="!zone.qrToken"
                        class="flex-1 flex items-center justify-center gap-1.5 py-2 text-sm font-medium text-violet-400 bg-violet-500/10 hover:bg-violet-500/20 rounded-lg transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                        title="View & Print QR Code"
                    >
                        <svg
                            class="w-4 h-4"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                        >
                            <path
                                stroke-linecap="round"
                                stroke-linejoin="round"
                                stroke-width="2"
                                d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z"
                            />
                        </svg>
                        QR Code
                    </button>
                    <!-- Edit -->
                    <button
                        @click="openEditModal(zone)"
                        class="flex-1 flex items-center justify-center gap-1.5 py-2 text-sm font-medium text-primary-400 bg-primary-500/10 hover:bg-primary-500/20 rounded-lg transition-colors"
                    >
                        <svg
                            class="w-4 h-4"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                        >
                            <path
                                stroke-linecap="round"
                                stroke-linejoin="round"
                                stroke-width="2"
                                d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                            />
                        </svg>
                        Edit
                    </button>
                    <!-- Delete -->
                    <button
                        @click="confirmDelete(zone)"
                        class="flex-1 flex items-center justify-center gap-1.5 py-2 text-sm font-medium text-red-400 bg-red-500/10 hover:bg-red-500/20 rounded-lg transition-colors"
                    >
                        <svg
                            class="w-4 h-4"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                        >
                            <path
                                stroke-linecap="round"
                                stroke-linejoin="round"
                                stroke-width="2"
                                d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                            />
                        </svg>
                        Delete
                    </button>
                </div>
            </div>
        </div>

        <!-- Modals -->
        <ConfirmModal
            :is-open="deleteModal.isOpen"
            title="Delete Geofence Zone"
            :message="`Remove '${deleteModal.zone?.name}'? Employees will no longer be able to check in via this zone.`"
            confirm-text="Delete"
            is-danger
            :loading="deleteModal.loading"
            @close="deleteModal.isOpen = false"
            @confirm="handleDelete"
        />

        <GeofenceForm
            :is-open="formModal.isOpen"
            :zone="formModal.zone"
            @close="formModal.isOpen = false"
            @save="handleFormSave"
        />

        <!-- ─── QR Code Modal ──────────────────────────────────────────────────────────────── -->
        <transition name="modal-fluid">
            <div
                v-if="qrModal.isOpen"
                class="fixed inset-0 z-50 flex items-center justify-center p-4"
            >
                <!-- Backdrop -->
                <div
                    class="absolute inset-0 bg-black/60 backdrop-blur-sm"
                    @click="qrModal.isOpen = false"
                ></div>

                <!-- Card -->
                <div
                    class="relative z-10 bg-gray-800 border border-gray-700/60 rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden"
                >
                    <!-- Header -->
                    <div
                        class="flex items-start justify-between p-5 border-b border-gray-700/50"
                    >
                        <div>
                            <h3 class="text-lg font-bold text-gray-100">
                                {{ qrModal.zone?.name }}
                            </h3>
                            <p class="text-sm text-gray-500 mt-0.5">
                                {{ qrModal.zone?.siteName || "No site name" }}
                                &middot;
                                {{ qrModal.zone?.radiusMeters }} m radius
                            </p>
                        </div>
                        <button
                            @click="qrModal.isOpen = false"
                            class="text-gray-500 hover:text-gray-200 transition-colors ml-4 shrink-0"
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
                                    d="M6 18L18 6M6 6l12 12"
                                />
                            </svg>
                        </button>
                    </div>

                    <!-- QR Code -->
                    <div class="flex flex-col items-center gap-4 p-6">
                        <!-- White background so QR is always readable -->
                        <div class="bg-white p-4 rounded-xl shadow-inner">
                            <img
                                v-if="qrModal.zone?.qrToken"
                                :src="qrCodeUrl(qrModal.zone)"
                                :alt="'QR Code for ' + qrModal.zone.name"
                                class="w-56 h-56 block"
                                loading="lazy"
                            />
                            <div
                                v-else
                                class="w-56 h-56 flex items-center justify-center text-gray-400 text-sm"
                            >
                                No QR token generated yet.<br />Edit &amp; save
                                the zone.
                            </div>
                        </div>

                        <!-- Token hint (truncated) -->
                        <p
                            class="text-xs text-gray-600 font-mono text-center break-all px-2"
                        >
                            Token:
                            {{ qrModal.zone?.qrToken?.slice(0, 16) }}&hellip;
                        </p>

                        <!-- Info note -->
                        <p class="text-xs text-gray-500 text-center">
                            This QR code is unique to this zone. It changes
                            whenever the zone is edited.
                        </p>
                    </div>

                    <!-- Footer actions -->
                    <div class="flex gap-3 px-6 pb-6">
                        <button
                            @click="qrModal.isOpen = false"
                            class="flex-1 py-2 text-sm font-medium text-gray-400 hover:text-gray-200 bg-gray-700/40 hover:bg-gray-700/70 rounded-lg transition-colors"
                        >
                            Close
                        </button>
                        <button
                            @click="printQrCode(qrModal.zone)"
                            :disabled="!qrModal.zone?.qrToken"
                            class="flex-1 flex items-center justify-center gap-2 py-2 text-sm font-semibold text-white bg-violet-600 hover:bg-violet-700 rounded-lg transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                        >
                            <svg
                                class="w-4 h-4"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                            >
                                <path
                                    stroke-linecap="round"
                                    stroke-linejoin="round"
                                    stroke-width="2"
                                    d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z"
                                />
                            </svg>
                            Print QR
                        </button>
                    </div>
                </div>
            </div>
        </transition>
    </div>
</template>

<style scoped>
.modal-fluid-enter-active,
.modal-fluid-leave-active {
    transition: opacity 0.2s ease;
}
.modal-fluid-enter-from,
.modal-fluid-leave-to {
    opacity: 0;
}
.modal-fluid-enter-active .relative {
    transition:
        transform 0.25s cubic-bezier(0.34, 1.56, 0.64, 1),
        opacity 0.2s ease;
}
.modal-fluid-enter-from .relative {
    transform: scale(0.94) translateY(10px);
    opacity: 0;
}
</style>
