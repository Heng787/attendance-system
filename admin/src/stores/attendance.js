import { defineStore } from 'pinia';
import api from '../api/client';

export const useAttendanceStore = defineStore('attendance', {
  state: () => ({
    live: [],
    logs: [],
    overtime: [],
    loading: false,
    pagination: { page: 1, totalPages: 1, total: 0 }
  }),
  actions: {
    async fetchLive() {
      this.loading = true;
      try {
        const { data } = await api.get('/attendance/live');
        this.live = data;
      } catch (err) {
        console.error(err);
      } finally {
        this.loading = false;
      }
    },
    async fetchLogs(params = {}) {
      this.loading = true;
      try {
        const { data, pagination } = await api.get('/attendance/logs', { params });
        this.logs = data;
        if(pagination) this.pagination = pagination;
      } catch (err) {
        console.error(err);
      } finally {
        this.loading = false;
      }
    },
    async overrideStatus(id, payload) {
      await api.patch(`/attendance/${id}/override`, payload);
    },
    async fetchOvertime(params = {}) {
      this.loading = true;
      try {
        const { data, pagination } = await api.get('/overtime', { params });
        this.overtime = data;
        if(pagination) this.pagination = pagination;
      } catch (err) {
        console.error(err);
      } finally {
        this.loading = false;
      }
    },
    async approveOvertime(id) {
      await api.patch(`/overtime/${id}/approve`);
    },
    async rejectOvertime(id) {
      await api.patch(`/overtime/${id}/reject`);
    }
  }
});