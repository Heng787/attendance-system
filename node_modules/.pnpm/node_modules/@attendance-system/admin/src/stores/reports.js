import { defineStore } from 'pinia';
import api from '../api/client';

export const useReportsStore = defineStore('reports', {
  state: () => ({
    punctuality: [],
    overtime: [],
    leave: [],
    headcount: null,
    loading: false,
  }),
  actions: {
    async fetchHeadcount() {
      this.loading = true;
      try {
        const { data } = await api.get('/reports/headcount');
        this.headcount = data;
      } catch (err) {
        console.error(err);
      } finally {
        this.loading = false;
      }
    },
    async fetchPunctuality(params = {}) {
      this.loading = true;
      try {
        const { data } = await api.get('/reports/punctuality', { params });
        this.punctuality = data;
      } catch (err) {
        console.error(err);
      } finally {
        this.loading = false;
      }
    },
    async fetchOvertime(params = {}) {
      this.loading = true;
      try {
        const { data } = await api.get('/reports/overtime', { params });
        this.overtime = data;
      } catch (err) {
        console.error(err);
      } finally {
        this.loading = false;
      }
    },
    async fetchLeave(params = {}) {
      this.loading = true;
      try {
        const { data } = await api.get('/reports/leave', { params });
        this.leave = data;
      } catch (err) {
        console.error(err);
      } finally {
        this.loading = false;
      }
    }
  }
});