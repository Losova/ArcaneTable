import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const ROOTS = ["src", "electron", "scripts", "tests"];
const EXTENSIONS = new Set([".js", ".mjs", ".cjs"]);

function collectFiles(dir, results = []) {
  if (!fs.existsSync(dir)) {
    return results;
  }
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      collectFiles(fullPath, results);
    } else if (EXTENSIONS.has(path.extname(entry.name))) {
      results.push(fullPath);
    }
  }
  return results;
}

const files = ROOTS.flatMap((root) => collectFiles(path.resolve(root)));
for (const file of files) {
  execFileSync(process.execPath, ["--check", file], { stdio: "inherit" });
}

console.log(`Syntax check passed (${files.length} files).`);
