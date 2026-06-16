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
          Define physical boundaries where employees can clock in and out.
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
        <p class="text-3xl font-bold text-gray-100 mt-1">{{ zones.length }}</p>
      </div>
      <div class="glass-card !p-4">
        <p class="text-xs text-gray-500 uppercase tracking-wider">Active</p>
        <p class="text-3xl font-bold text-emerald-400 mt-1">
          {{ activeCount }}
        </p>
      </div>
      <div class="glass-card !p-4 col-span-2 sm:col-span-1">
        <p class="text-xs text-gray-500 uppercase tracking-wider">Inactive</p>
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
      <div v-for="i in 3" :key="i" class="glass-card animate-pulse space-y-4">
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
        Add your first geofence zone so employees can check in from the correct
        location.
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
    <div v-else class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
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
          <StatusBadge :status="zone.isActive ? 'ACTIVE' : 'INACTIVE'" />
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
              {{ zone.center.lat.toFixed(5) }}, {{ zone.center.lng.toFixed(5) }}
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
        <div class="flex gap-2 mt-auto pt-4 border-t border-gray-700/40">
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
  </div>
</template>
