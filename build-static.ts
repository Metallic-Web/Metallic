import fs from "node:fs/promises";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";

const DIST = path.resolve("build");
const chemicalDir = path.dirname(
  fileURLToPath(import.meta.resolve("chemicaljs")),
);
const scope = path.join(chemicalDir, "..", "@mercuryworkshop");

const files = {
  "scramjet/scramjet.js": "scramjet/dist/scramjet.js",
  "scramjet/scramjet.wasm": "scramjet/dist/scramjet.wasm",
  "scramjet/scramjet-utils.js": "scramjet-utils/dist/scramjet-utils.js",
  "controller/controller.api.js": "scramjet-controller/dist/controller.api.js",
  "controller/controller.sw.js": "scramjet-controller/dist/controller.sw.js",
  "controller/controller.inject.js":
    "scramjet-controller/dist/controller.inject.js",
  "sw.js": path.relative(scope, path.join(chemicalDir, "sw.js")),
};

await Promise.all(
  Object.entries(files).map(async ([out, src]) => {
    const target = path.join(DIST, out);
    await fs.mkdir(path.dirname(target), { recursive: true });
    await fs.copyFile(path.join(scope, src), target);
  }),
);

const require = createRequire(path.join(chemicalDir, "package.json"));
const chobitsu = require.resolve("chobitsu");
const chii = path.join(
  path.dirname(require.resolve("chii/package.json")),
  "public",
  "front_end",
);

await fs.mkdir(path.join(DIST, "chobitsu"), { recursive: true });
await fs.copyFile(chobitsu, path.join(DIST, "chobitsu", "chobitsu.js"));
await fs.cp(chii, path.join(DIST, "chii"), { recursive: true });

console.log(
  `Copied ${Object.keys(files).length} proxy files and DevTools to ${DIST}`,
);
