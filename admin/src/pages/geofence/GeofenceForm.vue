<script setup>
import { ref, computed, watch, nextTick, onUnmounted } from "vue";
import api from "../../api/client";

const props = defineProps({
  isOpen: Boolean,
  zone: Object,
});

const emit = defineEmits(["close", "save"]);

const isEdit = computed(() => !!props.zone);

// ─── Form State ───────────────────────────────────────────────────────────────
const form = ref({
  name: "",
  siteName: "",
  lat: null,
  lng: null,
  radiusMeters: 100,
  isActive: true,
});

const errors = ref({ name: "", location: "", radiusMeters: "" });
const isSubmitting = ref(false);
const isTracking = ref(false); // NEW: Location tracking loading state
const apiError = ref("");

// ─── Map State ────────────────────────────────────────────────────────────────
const mapContainer = ref(null);
let mapInstance = null;
let markerInstance = null;
let circleInstance = null;
let L = null; // Leaflet namespace

const DEFAULT_CENTER = [11.5564, 104.9282]; // Phnom Penh
const DEFAULT_ZOOM = 15;

async function initMap() {
  L = (await import("leaflet")).default;
  await import("leaflet/dist/leaflet.css");

  delete L.Icon.Default.prototype._getIconUrl;
  L.Icon.Default.mergeOptions({
    iconRetinaUrl:
      "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
    iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
    shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  });

  if (!mapContainer.value) return;

  mapInstance = L.map(mapContainer.value, { zoomControl: true }).setView(
    DEFAULT_CENTER,
    DEFAULT_ZOOM,
  );

  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 19,
    attribution: "© OpenStreetMap contributors",
  }).addTo(mapInstance);

  const initLat = form.value.lat !== null ? form.value.lat : null;
  const initLng = form.value.lng !== null ? form.value.lng : null;

  if (initLat !== null && initLng !== null) {
    placePin(initLat, initLng);
    mapInstance.setView([initLat, initLng], DEFAULT_ZOOM);
  }

  mapInstance.on("click", (e) => {
    placePin(e.latlng.lat, e.latlng.lng);
  });
}

function placePin(lat, lng) {
  form.value.lat = lat;
  form.value.lng = lng;
  errors.value.location = "";

  if (!L || !mapInstance) return;

  if (markerInstance) {
    markerInstance.setLatLng([lat, lng]);
  } else {
    markerInstance = L.marker([lat, lng], { draggable: true }).addTo(
      mapInstance,
    );
    markerInstance.on("dragend", (e) => {
      const pos = e.target.getLatLng();
      form.value.lat = pos.lat;
      form.value.lng = pos.lng;
      updateCircle(pos.lat, pos.lng);
    });
  }

  updateCircle(lat, lng);
}

function updateCircle(lat, lng) {
  if (!L || !mapInstance) return;
  const radius = Number(form.value.radiusMeters) || 100;

  if (circleInstance) {
    circleInstance.setLatLng([lat, lng]);
    circleInstance.setRadius(radius);
  } else {
    circleInstance = L.circle([lat, lng], {
      radius,
      color: "#6366f1",
      fillColor: "#6366f1",
      fillOpacity: 0.15,
      weight: 2,
    }).addTo(mapInstance);
  }
}

function updateRadius() {
  if (form.value.lat !== null && form.value.lng !== null) {
    updateCircle(form.value.lat, form.value.lng);
  }
}

// ─── NEW: Track Current Location Function ─────────────────────────────────────
function trackCurrentLocation() {
  if (!navigator.geolocation) {
    errors.value.location = "Geolocation is not supported by your browser.";
    return;
  }

  isTracking.value = true;
  errors.value.location = "";

  navigator.geolocation.getCurrentPosition(
    (position) => {
      const { latitude, longitude } = position.coords;

      // Update form state and position visual pin
      placePin(latitude, longitude);

      // Smoothly pan map view to the current user location
      if (mapInstance) {
        mapInstance.flyTo([latitude, longitude], 16, {
          animate: true,
          duration: 1.5,
        });
      }
      isTracking.value = false;
    },
    (err) => {
      isTracking.value = false;
      switch (err.code) {
        case err.PERMISSION_DENIED:
          errors.value.location =
            "Location access denied. Please check your browser permissions.";
          break;
        case err.POSITION_UNAVAILABLE:
          errors.value.location = "Location information is unavailable.";
          break;
        case err.TIMEOUT:
          errors.value.location = "The request to get user location timed out.";
          break;
        default:
          errors.value.location =
            "An unknown error occurred while retrieving location.";
      }
    },
    {
      enableHighAccuracy: true,
      timeout: 8000,
      maximumAge: 0,
    },
  );
}

function destroyMap() {
  if (mapInstance) {
    mapInstance.remove();
    mapInstance = null;
    markerInstance = null;
    circleInstance = null;
  }
}

// ─── Lifecycle ────────────────────────────────────────────────────────────────
watch(
  () => props.isOpen,
  async (newVal) => {
    if (newVal) {
      form.value = {
        name: props.zone?.name ?? "",
        siteName: props.zone?.siteName ?? "",
        lat: props.zone?.center?.lat ?? null,
        lng: props.zone?.center?.lng ?? null,
        radiusMeters: props.zone?.radiusMeters ?? 100,
        isActive: props.zone?.isActive ?? true,
      };
      errors.value = { name: "", location: "", radiusMeters: "" };
      apiError.value = "";

      await nextTick();
      destroyMap();
      await initMap();
    } else {
      destroyMap();
    }
  },
);

watch(
  () => form.value.radiusMeters,
  () => updateRadius(),
);

onUnmounted(() => destroyMap());

// ─── Validation & Submit ──────────────────────────────────────────────────────
function validate() {
  let valid = true;
  errors.value = { name: "", location: "", radiusMeters: "" };

  if (!form.value.name.trim()) {
    errors.value.name = "Zone name is required.";
    valid = false;
  }

  if (form.value.lat === null || form.value.lng === null) {
    errors.value.location = "Please tap the map or use your current location.";
    valid = false;
  }

  const radius = Number(form.value.radiusMeters);
  if (isNaN(radius) || radius < 10) {
    errors.value.radiusMeters = "Radius must be at least 10 meters.";
    valid = false;
  }

  return valid;
}

async function handleSubmit() {
  if (!validate()) return;

  const payload = {
    name: form.value.name.trim(),
    siteName: form.value.siteName.trim() || null,
    center: { lat: form.value.lat, lng: form.value.lng },
    radiusMeters: Number(form.value.radiusMeters),
    isActive: form.value.isActive,
  };

  try {
    isSubmitting.value = true;
    apiError.value = "";
    if (isEdit.value) {
      await api.put(`/geofence/${props.zone._id}`, payload);
    } else {
      await api.post("/geofence", payload);
    }
    emit("save");
  } catch (err) {
    apiError.value = err.message || "Failed to save the geofence zone.";
  } finally {
    isSubmitting.value = false;
  }
}

function close() {
  if (!isSubmitting.value) emit("close");
}
</script>

<template>
  <transition name="fade">
    <div
      v-if="isOpen"
      class="fixed inset-0 z-50 flex items-center justify-center p-4"
    >
      <div
        class="absolute inset-0 bg-black/70 backdrop-blur-sm"
        @click="close"
      ></div>

      <div
        class="relative z-10 w-full max-w-3xl max-h-[90vh] flex flex-col glass-card shadow-2xl overflow-hidden"
      >
        <div
          class="flex justify-between items-center pb-5 mb-5 border-b border-gray-700/50 shrink-0"
        >
          <div>
            <h3 class="text-xl font-bold text-gray-100">
              {{ isEdit ? "Edit Geofence Zone" : "Add Geofence Zone" }}
            </h3>
            <p class="text-gray-400 text-sm mt-1">
              {{
                isEdit
                  ? `Editing: ${zone.name}`
                  : "Tap the map to pin your location, then set the check-in radius."
              }}
            </p>
          </div>
          <button
            @click="close"
            class="text-gray-400 hover:text-gray-200 transition-colors p-1"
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

        <div class="overflow-y-auto flex-1 space-y-5 pr-1">
          <div
            v-if="apiError"
            class="p-3 bg-red-500/10 border border-red-500/30 rounded-xl text-red-400 text-sm flex gap-2 items-start"
          >
            <svg
              class="w-4 h-4 shrink-0 mt-0.5"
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
            <span>{{ apiError }}</span>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div class="flex flex-col gap-1.5">
              <label for="gf-name" class="text-sm font-medium text-gray-300"
                >Zone Name <span class="text-red-400">*</span></label
              >
              <input
                id="gf-name"
                v-model="form.name"
                type="text"
                placeholder="e.g. Headquarters"
                required
                class="glass-input w-full"
                :class="{
                  'border-red-500/50 focus:ring-red-500/50': errors.name,
                }"
              />
              <p v-if="errors.name" class="text-red-400 text-xs">
                {{ errors.name }}
              </p>
            </div>
            <div class="flex flex-col gap-1.5">
              <label for="gf-site" class="text-sm font-medium text-gray-300"
                >Site Description</label
              >
              <input
                id="gf-site"
                v-model="form.siteName"
                type="text"
                placeholder="e.g. Phnom Penh Tower, Floor 18"
                class="glass-input w-full"
              />
            </div>
          </div>

          <div class="flex flex-col gap-2">
            <div class="flex items-center justify-between flex-wrap gap-2">
              <label class="text-sm font-medium text-gray-300">
                📍 Select Location on Map
                <span class="text-xs text-gray-500 ml-2"
                  >Click anywhere · Drag to reposition</span
                >
              </label>

              <div class="flex items-center gap-2">
                <button
                  type="button"
                  @click="trackCurrentLocation"
                  :disabled="isTracking"
                  class="flex items-center gap-1.5 text-xs font-medium bg-primary-500/20 text-primary-300 hover:bg-primary-500/30 active:bg-primary-500/40 border border-primary-500/30 px-2.5 py-1 rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <svg
                    :class="{ 'animate-spin': isTracking }"
                    class="w-3.5 h-3.5"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      v-if="isTracking"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      stroke-width="2"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    />
                    <path
                      v-else
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      stroke-width="2"
                      d="M12 11c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm6.364.364l-6.364 6.364-6.364-6.364a9 9 0 1112.728 0z"
                    />
                  </svg>
                  {{ isTracking ? "Locating..." : "Use Current Location" }}
                </button>

                <span
                  v-if="form.lat !== null"
                  class="font-mono text-xs text-primary-400 bg-primary-500/10 px-2 py-1 rounded-lg"
                >
                  {{ form.lat.toFixed(6) }}, {{ form.lng.toFixed(6) }}
                </span>
                <span v-else class="text-xs text-gray-500 italic"
                  >No location selected yet</span
                >
              </div>
            </div>

            <div
              id="geofence-map"
              ref="mapContainer"
              class="w-full h-72 rounded-xl overflow-hidden border border-gray-700/60 shadow-lg cursor-crosshair"
            ></div>
            <p v-if="errors.location" class="text-red-400 text-xs">
              {{ errors.location }}
            </p>
          </div>

          <div class="flex flex-col gap-2">
            <div class="flex items-center justify-between">
              <label
                for="radius-slider"
                class="text-sm font-medium text-gray-300"
              >
                🎯 Check-In Radius
              </label>
              <div class="flex items-center gap-2">
                <input
                  v-model.number="form.radiusMeters"
                  type="number"
                  min="10"
                  max="5000"
                  class="w-20 glass-input text-center text-sm py-1 px-2"
                  @input="updateRadius"
                />
                <span class="text-gray-400 text-sm">meters</span>
              </div>
            </div>
            <input
              id="radius-slider"
              v-model.number="form.radiusMeters"
              type="range"
              min="10"
              max="2000"
              step="10"
              class="w-full h-2 rounded-full appearance-none cursor-pointer accent-primary-500"
              @input="updateRadius"
            />
            <div class="flex justify-between text-xs text-gray-500">
              <span>10 m</span>
              <span class="text-primary-400 font-medium"
                >{{ form.radiusMeters }}m radius</span
              >
              <span>2,000 m</span>
            </div>
            <p v-if="errors.radiusMeters" class="text-red-400 text-xs">
              {{ errors.radiusMeters }}
            </p>
          </div>

          <div
            class="flex items-center gap-3 p-3 bg-dark-900/40 rounded-xl border border-gray-800"
          >
            <button
              type="button"
              @click="form.isActive = !form.isActive"
              class="relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-200 focus:outline-none"
              :class="form.isActive ? 'bg-primary-500' : 'bg-gray-700'"
            >
              <span
                class="inline-block h-4 w-4 transform rounded-full bg-white transition-transform duration-200"
                :class="form.isActive ? 'translate-x-6' : 'translate-x-1'"
              ></span>
            </button>
            <div>
              <p class="text-sm font-medium text-gray-200">
                {{ form.isActive ? "Zone Active" : "Zone Inactive" }}
              </p>
              <p class="text-xs text-gray-500">
                {{
                  form.isActive
                    ? "Employees can use this zone to check in/out"
                    : "Zone disabled — no check-ins allowed"
                }}
              </p>
            </div>
          </div>
        </div>

        <div
          class="flex justify-end gap-3 mt-5 pt-5 border-t border-gray-700/50 shrink-0"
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
            type="button"
            @click="handleSubmit"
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
            {{ isEdit ? "Save Changes" : "Create Zone" }}
          </button>
        </div>
      </div>
    </div>
  </transition>
</template>

<style scoped>
/* Ensure Leaflet map renders correctly inside a flex container */
#geofence-map :deep(.leaflet-container) {
  background: #1e293b;
}

/* Style the range slider thumb for WebKit */
input[type="range"]::-webkit-slider-thumb {
  -webkit-appearance: none;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  background: #6366f1;
  cursor: pointer;
  box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.25);
}
input[type="range"]::-moz-range-thumb {
  width: 18px;
  height: 18px;
  border-radius: 50%;
  background: #6366f1;
  cursor: pointer;
  border: none;
  box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.25);
}
</style>
