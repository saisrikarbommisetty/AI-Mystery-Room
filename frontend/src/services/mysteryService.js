import api from './api';

export const mysteryService = {
  checkHealth: () => api.get('/health'),
  createMystery: (payload) => api.post('/mysteries', payload),
  retryMystery: (id) => api.post(`/mysteries/${id}/retry`),
  getMysteryStatus: (id) => api.get(`/mysteries/${id}/status`),
  getMysteryOverview: (id) => api.get(`/mysteries/${id}`),
  getSuspects: (id) => api.get(`/mysteries/${id}/suspects`),
  getEvidence: (id, params = {}) => api.get(`/mysteries/${id}/evidence`, { params }),
  getTimeline: (id) => api.get(`/mysteries/${id}/timeline`),
};
