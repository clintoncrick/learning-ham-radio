import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { createHash } from "node:crypto";
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
export default defineConfig({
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
        writeFileSync(
          "dist/sw.js",
          template
            .replace(
              "addAll(ASSET_LIST)",
              "addAll(" + JSON.stringify(paths) + ")",
            )
            .replace("BUILD_ID", version),
        );
      },
    },
  ],
});
