import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      // Forwards /api requests to the local FastAPI backend during development.
      // In production, VITE_API_BASE_URL (set in .env) points directly at the
      // deployed backend instead, so this proxy is dev-only.
      "/api": {
        target: "http://localhost:8000",
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, ""),
      },
      // Prediction image URLs (image_path from the API, e.g. "/uploads/x.jpg")
      // are relative and point at the backend, not this dev server — proxy
      // them the same way so <img> tags resolve locally.
      "/uploads": {
        target: "http://localhost:8000",
        changeOrigin: true,
      },
    },
  },
});
