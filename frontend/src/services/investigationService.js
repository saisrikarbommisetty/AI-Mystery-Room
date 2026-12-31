import api from './api';

export const investigationService = {
  startSession: (mysteryId) => api.post('/investigations', { mysteryId }),
  getSession: (sessionId) => api.get(`/investigations/${sessionId}`),
  updateNotes: (sessionId, payload) => api.patch(`/investigations/${sessionId}/notes`, payload),
  markEvidenceReviewed: (sessionId, evidenceId) =>
    api.post(`/investigations/${sessionId}/evidence/${evidenceId}/review`),
  requestHint: (sessionId) => api.post(`/investigations/${sessionId}/hint`),
  askAssistant: (sessionId, question) =>
    api.post(`/investigations/${sessionId}/assistant`, { question }),
  submitAccusation: (sessionId, payload) =>
    api.post(`/investigations/${sessionId}/accuse`, payload),
  getResults: (sessionId) => api.get(`/investigations/${sessionId}/results`),
  getBoard: (sessionId) => api.get(`/investigations/${sessionId}/board`),
  saveBoard: (sessionId, payload) => api.put(`/investigations/${sessionId}/board`, payload),
};
