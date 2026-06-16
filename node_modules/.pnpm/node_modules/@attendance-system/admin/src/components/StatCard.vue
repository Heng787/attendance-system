<script setup>
defineProps({
  title: String,
  value: [String, Number],
  trend: Number,
  color: {
    type: String,
    default: "primary", // primary, success, warning, danger, purple
  },
});

const colorClasses = {
  primary:
    "bg-gradient-to-br from-primary-500 to-blue-600 shadow-primary-500/30 text-white",
  success:
    "bg-gradient-to-br from-emerald-500 to-teal-600 shadow-emerald-500/30 text-white",
  warning:
    "bg-gradient-to-br from-amber-500 to-orange-600 shadow-amber-500/30 text-white",
  danger:
    "bg-gradient-to-br from-red-500 to-rose-600 shadow-red-500/30 text-white",
  purple:
    "bg-gradient-to-br from-purple-500 to-indigo-600 shadow-purple-500/30 text-white",
};
</script>
<template>
  <div class="glass-card flex items-center gap-5">
    <div
      class="w-14 h-14 rounded-2xl flex items-center justify-center shadow-lg"
      :class="colorClasses[color] || colorClasses.primary"
    >
      <slot name="icon"></slot>
    </div>
    <div>
      <p
        class="text-sm font-medium text-gray-400 uppercase tracking-wider mb-1"
      >
        {{ title }}
      </p>
      <h3 class="text-2xl font-bold text-gray-100">{{ value }}</h3>
      <p
        v-if="trend"
        class="text-xs font-medium mt-1"
        :class="trend > 0 ? 'text-emerald-400' : 'text-red-400'"
      >
        <span v-if="trend > 0">↑</span><span v-else>↓</span>
        {{ Math.abs(trend) }}% from last month
      </p>
    </div>
  </div>
</template>
