import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { foundryApiPlugin } from "./vite-plugins/foundry-api";

export default defineConfig({
  plugins: [react(), tailwindcss(), foundryApiPlugin()],
  server: {
    host: "127.0.0.1",
    port: 5178,
  },
  preview: {
    host: "127.0.0.1",
    port: 4179,
  },
});
