import { readFileSync } from "node:fs";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

const { version } = JSON.parse(readFileSync(new URL("./package.json", import.meta.url), "utf8")) as { version: string };

export default defineConfig({
  plugins: [react()],
  define: {
    __PRAXIS_IDENTITY_MODULE_VERSION__: JSON.stringify(version),
    "process.env.NODE_ENV": JSON.stringify("production"),
  },
  build: {
    emptyOutDir: true,
    lib: {
      entry: "src/index.tsx",
      formats: ["es"],
      fileName: () => `praxis-identity-module.v${version}.js`,
    },
    outDir: "../backend/internal/httpapi/frontendmodule/assets",
    rollupOptions: {
      output: {
        inlineDynamicImports: true,
      },
    },
  },
});
