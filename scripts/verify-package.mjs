// Usage: node scripts/verify-package.mjs path/to/app.asar
import { normalize } from "node:path";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { extractFile, listPackage, statFile } from "@electron/asar";

const archive = process.argv[2];
assert(archive, "Pass the packaged app.asar file");
const expected = execFileSync("git", ["ls-files", "-z", "src"], { encoding: "utf8" })
  .split("\0").filter(name => /\.(css|js)$/.test(name));
expected.push("index.html", "README.md", "style.css", "vendor/three.module.js", "electron/main.cjs");
const names = listPackage(archive).map(name => name.replaceAll("\\", "/").slice(1))
  .filter(name => !statFile(archive, normalize(name)).files);
assert.deepEqual(names.sort(), [...expected, "package.json"].sort());
for (const name of expected) {
  assert(extractFile(archive, normalize(name)).equals(readFileSync(name)), "Unexpected contents in " + name);
}
const manifest = JSON.parse(extractFile(archive, "package.json"));
const source = JSON.parse(readFileSync("package.json"));
for (const key of Object.keys(manifest)) {
  assert(Object.hasOwn(source, key));
  assert.deepEqual(manifest[key], source[key]);
}
assert.equal(manifest.main, "electron/main.cjs");
assert.equal(manifest.version, source.version);
console.log("Verified", names.length, "packaged files for", manifest.version);
