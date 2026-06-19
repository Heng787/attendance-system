import { createRouter, createWebHistory } from "vue-router";
import { useAuthStore } from "../stores/auth";
import AdminLayout from "../layouts/AdminLayout.vue";

const routes = [
  {
    path: "/login",
    name: "Login",
    component: () => import("../pages/auth/Login.vue"),
    meta: { public: true },
  },
  {
    path: "/",
    component: AdminLayout,
    children: [
      {
        path: "",
        name: "Dashboard",
        component: () => import("../pages/dashboard/Dashboard.vue"),
      },
      {
        path: "employees",
        name: "Employees",
        component: () => import("../pages/employees/EmployeeList.vue"),
      },
      {
        path: "employees/shifts",
        name: "Shifts",
        component: () => import("../pages/employees/ShiftManagement.vue"),
      },
      {
        path: "attendance/live",
        name: "LiveAttendance",
        component: () => import("../pages/attendance/LiveView.vue"),
      },
      {
        path: "attendance/logs",
        name: "AttendanceLogs",
        component: () => import("../pages/attendance/DailyScanLog.vue"),
      },
      {
        path: "attendance/overtime",
        name: "Overtime",
        component: () => import("../pages/attendance/Overtime.vue"),
      },
      {
        path: "leave/requests",
        name: "LeaveRequests",
        component: () => import("../pages/leave/LeaveRequests.vue"),
      },
      {
        path: "leave/balances",
        name: "LeaveBalances",
        component: () => import("../pages/leave/LeaveBalances.vue"),
      },
      {
        path: "reports/punctuality",
        name: "ReportPunctuality",
        component: () => import("../pages/reports/PunctualityReport.vue"),
      },
      {
        path: "settings/geofence",
        name: "Geofence",
        component: () => import("../pages/geofence/GeofenceZones.vue"),
      },
      {
        path: "settings/audit",
        name: "AuditLogs",
        component: () => import("../pages/audit/AuditLog.vue"),
      },
    ],
  },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

// Navigation guard
router.beforeEach((to, from, next) => {
  const authStore = useAuthStore();
  const isAuthenticated = authStore.isAuthenticated;
  const isAdmin = authStore.isAdmin;

  if (!to.meta.public && !isAuthenticated) {
    next({ name: "Login" });
  } else if (!to.meta.public && !isAdmin) {
    // Authenticated but not an admin, logout and redirect to login
    authStore.logout();
    next({ name: "Login" });
  } else if (to.name === "Login" && isAuthenticated && isAdmin) {
    next({ name: "Dashboard" });
  } else {
    next();
  }
});

export default router;
