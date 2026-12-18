import fs from "node:fs/promises";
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

console.log(`Copied ${Object.keys(files).length} proxy files to ${DIST}`);
