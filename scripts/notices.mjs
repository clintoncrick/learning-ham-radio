import { error } from "node:console";
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import process from "node:process";

const read = (path) => readFileSync(path, "utf8").replaceAll("\r\n", "\n");
const { packages } = JSON.parse(read("package-lock.json"));
const output = "THIRD-PARTY-NOTICES.txt";

// Include the Worker, transitive dependencies and Vite's browser preload helper.
const paths = Object.keys(packages)
  .filter(
    (path) => path && (!packages[path].dev || path === "node_modules/vite"),
  )
  .sort();

function notice(path) {
  const { name, version } = JSON.parse(read(path + "/package.json"));
  if (version !== packages[path].version)
    throw new Error(`Unexpected version of ${name}. Run npm ci first.`);

  const files = readdirSync(path)
    .filter((file) =>
      /^(licen[cs]e|copying|notice|ofl)(\.(md|txt))?$/i.test(file),
    )
    .sort();
  if (!files.some((file) => !/^notice/i.test(file)))
    throw new Error(`Review the missing license for ${name} before shipping.`);

  let text = files.map((file) => read(path + "/" + file).trim()).join("\n\n");
  if (name === "vite") {
    // Only the core helper ships. The rest of this file covers build tools.
    text = text.split("\n# Licenses of bundled dependencies")[0].trim();
  }
  if (!text) throw new Error(`Empty notice for ${name}`);
  return name + " " + version + "\n\n" + text.replace(/[ \t]+$/gm, "");
}

const notices = paths.map(notice).join("\n\n") + "\n";
if (process.argv.includes("--check")) {
  if (read(output) !== notices) {
    error("Run npm run notices and commit the updated " + output);
    process.exitCode = 1;
  }
} else {
  writeFileSync(output, notices);
}
