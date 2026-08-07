import axios from "axios";

// In dev, VITE_API_BASE_URL is usually unset and requests go to "/api",
// which vite.config.js proxies to http://localhost:8000.
// In production (Vercel), set VITE_API_BASE_URL to the deployed Render URL.
const baseURL = import.meta.env.VITE_API_BASE_URL || "/api";

const api = axios.create({ baseURL });

// Attach the JWT (if present) to every outgoing request.
api.interceptors.request.use((config) => {
  const token = sessionStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// If the backend ever returns 401 (expired/invalid token), clear local
// auth state so the app doesn't keep sending a dead token.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      sessionStorage.removeItem("token");
      sessionStorage.removeItem("user");
    }
    return Promise.reject(error);
  }
);

export default api;
