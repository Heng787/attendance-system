import { defineStore } from "pinia";
import api from "../api/client";

export const useEmployeesStore = defineStore("employees", {
  state: () => ({
    employees: [],
    departments: [],
    shifts: [],
    geofences: [],
    loading: false,
    pagination: { page: 1, totalPages: 1, total: 0 },
  }),
  actions: {
    async fetchEmployees(params = {}) {
      this.loading = true;
      try {
        const { data, pagination } = await api.get("/employees", { params });
        this.employees = data;
        this.pagination = pagination;
      } catch (err) {
        console.error("Failed to fetch employees", err);
      } finally {
        this.loading = false;
      }
    },
    async fetchDepartments() {
      try {
        const res = await api.get("/employees/departments");
        this.departments = res.data;
      } catch (err) {
        console.error("Failed to fetch departments", err);
      }
    },
    async fetchShifts() {
      try {
        const res = await api.get("/employees/shifts");
        this.shifts = res.data;
      } catch (err) {
        console.error("Failed to fetch shifts", err);
      }
    },
    async fetchGeofences() {
      try {
        const res = await api.get("/geofence");
        this.geofences = res.data;
      } catch (err) {
        console.error("Failed to fetch geofences", err);
      }
    },
    async createShift(data) {
      const res = await api.post("/employees/shifts", data);
      return res.data;
    },
    async updateShift(id, data) {
      const res = await api.put(`/employees/shifts/${id}`, data);
      return res.data;
    },
    async deleteShift(id) {
      const res = await api.delete(`/employees/shifts/${id}`);
      return res.data;
    },
    async createEmployee(data) {
      const res = await api.post("/employees", data);
      return res.data;
    },
    async updateEmployee(id, data) {
      const res = await api.put(`/employees/${id}`, data);
      return res.data;
    },
    async deactivateEmployee(id) {
      const res = await api.patch(`/employees/${id}/deactivate`);
      return res.data;
    },
    async deleteEmployee(id) {
      const res = await api.delete(`/employees/${id}`);
      return res.data;
    },
  },
});
