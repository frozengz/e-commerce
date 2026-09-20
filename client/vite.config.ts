import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// Запросы /api проксируются на бэкенд: браузер видит один origin,
// поэтому httpOnly-cookie с сессией работает без настройки CORS.
// Адрес 127.0.0.1 указан явно: на Windows «localhost» иногда резолвится в IPv6 (::1),
// а сервер слушает IPv4 — тогда браузер показывает ERR_CONNECTION_REFUSED.
export default defineConfig({
  plugins: [react()],
  server: {
    host: "127.0.0.1",
    port: 5173,
    strictPort: true,
    proxy: {
      "/api": {
        target: "http://127.0.0.1:4000",
        changeOrigin: true,
      },
    },
  },
});
