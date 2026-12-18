import { build } from "esbuild";
import { readFileSync, mkdirSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
const read = (p) => readFileSync(p, "utf8");
const { outputFiles } = await build({
  entryPoints: ["src/main.js"],
  bundle: true,
  write: false,
  format: "esm",
  minify: true,
  legalComments: "inline",
  define: { "import.meta.hot": "false" },
});
const code = outputFiles[0].text.replace(/<\/script/gi, "<\\/script");
const hash = createHash("sha256").update(code).digest("base64");
const page = read("index.html")
  .replace(
    /<link rel="stylesheet" href="([^"]+)" \/>/g,
    (_, path) => "<style>" + read(path) + "</style>",
  )
  .replace("script-src 'self'", "script-src 'sha256-" + hash + "'")
  .replace(
    '<script type="module" src="./src/main.js"></script>',
    () => '<script type="module">' + code + "</script>",
  );
if (page.includes('src="./') || page.includes('href="./'))
  throw Error("Unbundled local assets");
const web = process.argv.includes("--web");
mkdirSync(web ? "dist" : "out", { recursive: true });
writeFileSync(web ? "dist/index.html" : "out/Arcane-Table.html", page);
