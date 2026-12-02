import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

let inMemoryToken = null;

export function setApiToken(token) {
  inMemoryToken = token || null;
}

export function getApiToken() {
  return inMemoryToken;
}

export const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 60000,
  withCredentials: true,
  headers: {
    'X-Requested-With': 'XMLHttpRequest',
  },
});

api.interceptors.request.use((config) => {
  if (inMemoryToken) {
    config.headers.Authorization = `Bearer ${inMemoryToken}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const message =
      error.response?.data?.message || error.message || 'An unexpected error occurred.';
    return Promise.reject(new Error(message));
  }
);
