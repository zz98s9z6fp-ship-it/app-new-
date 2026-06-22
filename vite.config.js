import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// base: "./" makes asset paths relative, so the built site works whether it's
// served from a domain root (Netlify/Vercel) OR a subfolder (GitHub Pages).
export default defineConfig({
  plugins: [react()],
  base: "./",
});
