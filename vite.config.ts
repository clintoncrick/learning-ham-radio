import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { createHash } from "node:crypto";
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import pkg from "./package.json" with { type: "json" };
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
          .filter(
            (e) => e.isFile() && e.name !== "sw.js" && e.name !== "_headers",
          )
          .map((e) =>
            (e.parentPath + "/" + e.name).replaceAll("\\", "/").slice(4),
          )
          .sort();
        const hash = createHash("sha256");
        const template = readFileSync("worker/offline.js", "utf8");
        for (const path of paths)
          hash.update(path).update(readFileSync("dist" + path));
        const version = hash.update(template).digest("hex").slice(0, 16);
        // The running document and the network-only marker identify the same build.
        const html = readFileSync("dist/index.html", "utf8");
        writeFileSync(
          "dist/index.html",
          html.replace(
            "</head>",
            `<meta name="lhr-build" content="${version}"></head>`,
          ),
        );
        writeFileSync(
          "dist/version.json",
          JSON.stringify({ version: pkg.version, build: version }),
        );
        // Workers redirects /index.html to /. Cache the final navigation URL.
        const urls = paths.map((path) => (path === "/index.html" ? "/" : path));
        writeFileSync(
          "dist/sw.js",
          template
            .replace("ASSET_LIST.map", JSON.stringify(urls) + ".map")
            .replace("BUILD_ID", version),
        );
      },
    },
  ],
});
