import { defineStore } from 'pinia';
import api from '../api/client';

export const useLeaveStore = defineStore('leave', {
  state: () => ({
    requests: [],
    balances: [],
    policies: [],
    loading: false,
    pagination: { page: 1, totalPages: 1, total: 0 }
  }),
  actions: {
    async fetchRequests(params = {}) {
      this.loading = true;
      try {
        const { data, pagination } = await api.get('/leave/requests', { params });
        this.requests = data;
        if(pagination) this.pagination = pagination;
      } catch (err) {
        console.error(err);
      } finally {
        this.loading = false;
      }
    },
    async approve(id, note) {
      await api.patch(`/leave/${id}/approve`, { reviewNote: note });
    },
    async reject(id, note) {
      await api.patch(`/leave/${id}/reject`, { reviewNote: note });
    },
    async fetchBalances(params = {}) {
      this.loading = true;
      try {
        const { data } = await api.get('/leave/balances', { params });
        this.balances = data;
      } catch (err) {
        console.error(err);
      } finally {
        this.loading = false;
      }
    },
    async fetchPolicies() {
      this.loading = true;
      try {
        const { data } = await api.get('/leave/policy');
        this.policies = data;
      } catch (err) {
        console.error(err);
      } finally {
        this.loading = false;
      }
    },
    async upsertPolicy(payload) {
      await api.post('/leave/policy', payload);
    },
    async allocateBulkGlobally(payload) {
      this.loading = true;
      try {
        await api.post('/leave/balances/allocate-bulk', payload);
        await this.fetchBalances();
      } catch (err) {
        console.error(err);
        throw err;
      } finally {
        this.loading = false;
      }
    }
  }
});