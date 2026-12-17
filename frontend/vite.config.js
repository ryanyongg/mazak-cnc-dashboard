import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    host: "0.0.0.0",          // LAN-accessible
    port: 5173,
    strictPort: true,

    // For LAN, you don't need allowedHosts=true unless you expect unusual Host headers.
    // Keep it permissive if you want:
    allowedHosts: true,

    proxy: {
      "/api": {
        target: "http://127.0.0.1:5055",  // Flask bridge is on the SAME host machine
        changeOrigin: true,
        secure: false,
      },
    },
  },
});
