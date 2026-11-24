import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  base: "/static/",
  build: {
    manifest: "manifest.json",
    outDir: "dist",
    rolldownOptions: { input: "src/main.tsx" },
  },
  server: {
    origin: "http://localhost:5173",
    cors: { origin: "http://localhost:8000" },
  },
  test: {
    include: ["src/**/*.test.{ts,tsx}"],
  },
});
