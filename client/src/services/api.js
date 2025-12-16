import axios from "axios";

// In production (built app), use relative URL. In development, use full URL.
const API_BASE_URL =
  import.meta.env.VITE_API_URL ||
  (import.meta.env.DEV ? "http://localhost:5000/api" : "/api");

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Request interceptor for logging
api.interceptors.request.use(
  (config) => {
    console.log(`API Request: ${config.method.toUpperCase()} ${config.url}`);
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error("API Error:", error.response?.data || error.message);
    return Promise.reject(error);
  }
);

// Container API
export const containerAPI = {
  getAll: (includeAll = true) => api.get(`/containers?all=${includeAll}`),
  getById: (id) => api.get(`/containers/${id}`),
  start: (id) => api.post(`/containers/${id}/start`),
  stop: (id) => api.post(`/containers/${id}/stop`),
  restart: (id) => api.post(`/containers/${id}/restart`),
  remove: (id, force = false) => api.delete(`/containers/${id}?force=${force}`),
  getLogs: (id, tail = 100) => api.get(`/containers/${id}/logs?tail=${tail}`),
  getStats: (id) => api.get(`/containers/${id}/stats`),
};

// Image API
export const imageAPI = {
  getAll: () => api.get("/images"),
  remove: (id, force = false) => api.delete(`/images/${id}?force=${force}`),
};

// System API
export const systemAPI = {
  getInfo: () => api.get("/system/info"),
};

export default api;
