import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig(({ mode }) => {
  const projectManagerUrl = loadEnv(mode, process.cwd(), "VITE_").VITE_PROJECT_MANAGER_API_URL?.trim();

  return {
    root: ".", // project root, usually your repo root
    plugins: [react()],
    build: {
      outDir: "dist",
      emptyOutDir: true,
    },
    server: {
      port: 8080,
      open: false, // set to true to open the browser automatically
      strictPort: true, // fail if the port is already in use
      allowedHosts: true,
      proxy: projectManagerUrl ? {
        "/project-manager": {
          target: projectManagerUrl,
          changeOrigin: true,
        },
      } : undefined,
    },
  };
});
