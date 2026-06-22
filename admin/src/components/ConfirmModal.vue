<script setup>
defineProps({
    isOpen: Boolean,
    title: String,
    message: String,
    confirmText: { type: String, default: "Confirm" },
    cancelText: { type: String, default: "Cancel" },
    isDanger: { type: Boolean, default: false },
    loading: { type: Boolean, default: false },
});

const emit = defineEmits(["close", "confirm"]);

const close = () => emit("close");
const confirm = () => emit("confirm");
</script>

<style scoped>
.modal-fluid-enter-active,
.modal-fluid-leave-active {
    transition: opacity 0.25s cubic-bezier(0.25, 1, 0.5, 1);
}

/* Outer wrapper base opacity setups */
.modal-fluid-enter-from,
.modal-fluid-leave-to {
    opacity: 0;
}

/* --- Nested Child Selector Magic ---
   This custom rule allows the backdrop and the central card to possess
   independent velocity properties even though they belong to a single v-if layer. */

/* Fluid Entry Motion: Adds an organic scale-up slide using a custom spring bounce curve */
.modal-fluid-enter-active .glass-card {
    transition:
        transform 0.35s cubic-bezier(0.34, 1.56, 0.64, 1),
        opacity 0.25s ease-out;
}

/* Quick Departure Motion: Snaps downward smoothly out of frame */
.modal-fluid-leave-active .glass-card {
    transition:
        transform 0.2s cubic-bezier(0.25, 1, 0.5, 1),
        opacity 0.2s ease-in;
}

/* Hidden Structural baselines before trigger rules engage */
.modal-fluid-enter-from .glass-card {
    transform: scale(0.93) translateY(12px);
    opacity: 0;
}

.modal-fluid-leave-to .glass-card {
    transform: scale(0.97) translateY(8px);
    opacity: 0;
}

/* Minor pulse accent decoration rules */
.animate-pulse-slow {
    animation: pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite;
}
@keyframes pulse {
    0%,
    100% {
        opacity: 1;
    }
    50% {
        opacity: 0.7;
    }
}
</style>
<template>
    <transition name="modal-fluid">
        <!-- Main Modal Gateway Wrapper -->
        <div
            v-if="isOpen"
            class="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-hidden"
        >
            <!-- Backdrop Layer: Smoothly blurs and fades out the background dashboard -->
            <div
                class="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity duration-300"
                @click="close"
            ></div>

            <!-- Modal Content Card: Implements smooth hardware-accelerated transforms -->
            <div
                class="relative glass-card w-full max-w-md bg-gray-800/90 border border-gray-700/60 p-6 rounded-xl shadow-2xl z-10 select-none overflow-hidden"
            >
                <!-- Header Info Layout Grid -->
                <div class="flex items-start gap-4">
                    <!-- Adaptive Context Icon Indicator -->
                    <div
                        class="shrink-0 w-10 h-10 rounded-full flex items-center justify-center transition-colors duration-300 shadow-inner"
                        :class="
                            isDanger
                                ? 'bg-red-500/10 text-red-400 border border-red-500/20'
                                : 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20'
                        "
                    >
                        <svg
                            v-if="isDanger"
                            class="w-5 h-5 animate-pulse-slow"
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
                        <svg
                            v-else
                            class="w-5 h-5"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                        >
                            <path
                                stroke-linecap="round"
                                stroke-linejoin="round"
                                stroke-width="2"
                                d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                            />
                        </svg>
                    </div>

                    <div class="flex-1">
                        <h3
                            class="text-lg font-bold text-gray-100 tracking-tight leading-6"
                        >
                            {{ title }}
                        </h3>
                        <p class="mt-2 text-sm text-gray-400 leading-relaxed">
                            {{ message }}
                        </p>
                        <!-- Optional extra content (e.g. rejection reason textarea) -->
                        <div v-if="$slots.default" class="mt-4">
                            <slot />
                        </div>
                    </div>
                </div>

                <!-- Action Control Buttons Footer Matrix -->
                <div
                    class="flex justify-end gap-2.5 mt-6 pt-4 border-t border-gray-700/40"
                >
                    <button
                        @click="close"
                        class="px-4 py-2 text-sm font-medium text-gray-400 hover:text-gray-200 bg-transparent hover:bg-gray-700/30 rounded-lg transition-all duration-200"
                    >
                        {{ cancelText }}
                    </button>

                    <button
                        @click="confirm"
                        :disabled="loading"
                        class="px-4 py-2 text-sm font-semibold text-white rounded-lg shadow-md transition-all duration-200 flex items-center gap-2 relative overflow-hidden group hover:scale-[1.01] active:scale-[0.99] disabled:opacity-50 disabled:pointer-events-none"
                        :class="
                            isDanger
                                ? 'bg-red-600 hover:bg-red-700'
                                : 'bg-indigo-600 hover:bg-indigo-700'
                        "
                    >
                        <!-- Built-In Inline Async Loading Spinner -->
                        <svg
                            v-if="loading"
                            class="animate-spin h-4 w-4 text-white"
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
                        <span>{{ confirmText }}</span>
                    </button>
                </div>
            </div>
        </div>
    </transition>
</template>
