<script setup>
import { computed } from "vue";

const props = defineProps({
  status: {
    type: String,
    required: true,
  },
});

const text = computed(() => {
  return props.status.replace(/_/g, " ");
});

const computedClasses = computed(() => {
  switch (props.status.toUpperCase()) {
    case "ON_TIME":
    case "APPROVED":
    case "ACTIVE":
      return "bg-emerald-500/10 text-emerald-400 border-emerald-500/20 shadow-emerald-500/10";
    case "LATE":
    case "PENDING":
    case "INACTIVE":
      return "bg-amber-500/10 text-amber-400 border-amber-500/20 shadow-amber-500/10";
    case "EARLY_OUT":
    case "CANCELLED":
      return "bg-blue-500/10 text-blue-400 border-blue-500/20 shadow-blue-500/10";
    case "ABSENT":
    case "REJECTED":
      return "bg-red-500/10 text-red-400 border-red-500/20 shadow-red-500/10";
    default:
      return "bg-gray-500/10 text-gray-400 border-gray-500/20 shadow-gray-500/10";
  }
});
</script>
<template>
  <span
    class="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider border shadow-sm"
    :class="computedClasses"
  >
    {{ text }}
  </span>
</template>
