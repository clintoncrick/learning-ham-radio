import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { createHash } from "node:crypto";
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
export default defineConfig({
  build: {
    rollupOptions: {
      output: {
        // Keep the dated exam pool cacheable across lesson edits.
        manualChunks: {
          "technician-pool": ["./src/content/e2-2026.json"],
          "choice-feedback": ["./src/content/alternatives.ts"],
        },
      },
    },
  },
  plugins: [
    react(),
    {
      name: "offline-shell",
      apply: "build",
      closeBundle() {
        const paths = readdirSync("dist", {
          recursive: true,
          withFileTypes: true,
        })
          .filter((e) => e.isFile() && e.name !== "sw.js")
          .map((e) =>
            (e.parentPath + "/" + e.name).replaceAll("\\", "/").slice(4),
          )
          .sort();
        const hash = createHash("sha256");
        const template = readFileSync("worker/offline.js", "utf8");
        for (const path of paths)
          hash.update(path).update(readFileSync("dist" + path));
        const version = hash.update(template).digest("hex").slice(0, 16);
        // Workers redirects /index.html to /. Cache the final navigation URL.
        const urls = paths.map((path) => (path === "/index.html" ? "/" : path));
        writeFileSync(
          "dist/sw.js",
          template
            .replace(
              "addAll(ASSET_LIST)",
              "addAll(" + JSON.stringify(urls) + ")",
            )
            .replace("BUILD_ID", version),
        );
      },
    },
  ],
});
