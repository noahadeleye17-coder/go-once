import { cp } from "node:fs/promises";
import path from "node:path";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite";

const here = import.meta.dirname;
// The bridge needs the agent runtime next to it. Go Once already has a copy, so this site uses the same files.
const copyRuntime = { name: "copy-runtime", closeBundle: () => cp(path.join(here, "../public/runtime"), path.join(here, "dist/runtime"), { recursive: true }) };

export default defineConfig({
  root: here,
  base: "./",
  plugins: [react(), tailwindcss(), copyRuntime],
  resolve: { alias: { "@": path.resolve(here, "../src") } },
  build: { target: "es2022", emptyOutDir: true },
});
