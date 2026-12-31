import axios from 'axios';

const baseURL = import.meta.env.VITE_API_BASE_URL || '/api/v1';

const api = axios.create({
  baseURL,
  timeout: 60000,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('amr_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const message =
      error?.response?.data?.message ||
      error?.message ||
      'Unable to reach the server. Please ensure the backend is running.';
    const customError = new Error(message);
    customError.status = error?.response?.status;
    customError.code = error?.response?.data?.code;
    customError.details = error?.response?.data?.details;
    return Promise.reject(customError);
  }
);

export default api;
