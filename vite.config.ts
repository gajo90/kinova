import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { VitePWA } from "vite-plugin-pwa";
export default defineConfig({
  base: "./", define: { __VERSION__: JSON.stringify(process.env.KINOVA_VERSION ?? process.env.COMMIT_REF?.slice(0, 7) ?? "local") },
  // Three.js y React cambian poco: van aparte para que cada actualización baje solo lo nuevo
  build: { chunkSizeWarningLimit: 1200, rolldownOptions: { output: { codeSplitting: { groups: [{ name: "motor3d", test: /node_modules[\\/]three/ }, { name: "react", test: /node_modules[\\/](react|react-dom|scheduler)[\\/]/ }] } } } },
  plugins: [react(), tailwindcss(), VitePWA({
    registerType: "prompt", injectRegister: null, includeAssets: ["icono.svg", "apple-touch-icon.png"],
    // el modelo 3D se guarda al instalar para que la app funcione sin conexión
    workbox: { globPatterns: ["**/*.{js,css,html,svg,png,webp,woff2,glb}"], maximumFileSizeToCacheInBytes: 20e6 },
    manifest: { id: "./", name: "Kinova", short_name: "Kinova", description: "Atlas 3D de músculos, nervios y raíces para estudiar y explicar.", lang: "es", start_url: "./", scope: "./", display: "standalone", background_color: "#E6EDF2", theme_color: "#F4F8FA", categories: ["medical", "education"],
      icons: [{ src: "icono-192.png", sizes: "192x192", type: "image/png" }, { src: "icono-512.png", sizes: "512x512", type: "image/png" }, { src: "icono-maskable.png", sizes: "512x512", type: "image/png", purpose: "maskable" }] },
  })],
});
