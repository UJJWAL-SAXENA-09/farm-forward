import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import path from "node:path";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    host: "127.0.0.1",
    fs: { allow: [path.resolve(import.meta.dirname, "..")] },
    proxy: {
      "/api": "http://127.0.0.1:5050",
      "/image-api": {
        target: "http://127.0.0.1:8000",
        rewrite: (value) => value.replace(/^\/image-api/, ""),
      },
    },
  },
});
