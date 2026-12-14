import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const PORT = Number(process.env.PORT || 4173);

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".mp4": "video/mp4",
  ".ico": "image/x-icon",
};

const server = http.createServer((req, res) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  if (!["GET", "HEAD"].includes(req.method) ||
      ![`127.0.0.1:${PORT}`, `localhost:${PORT}`].includes(req.headers.host)) {
    res.writeHead(403).end();
    return;
  }
  const cleanUrl = (req.url || "/").split("?")[0];
  const relativePath = cleanUrl === "/" ? "index.html" : cleanUrl.replace(/^\/+/, "");
  const filePath = path.resolve(ROOT, relativePath);

  if (!["index.html","style.css","vendor/three.module.js"].includes(relativePath) &&
    !(relativePath.startsWith("src/") && filePath.startsWith(path.join(ROOT,"src")+path.sep) && /\.(js|css)$/.test(filePath))) {
    res.writeHead(403);
    res.end("Forbidden");
    return;
  }

  try {
    if (fs.realpathSync(filePath) !== filePath) {
      res.writeHead(403).end();
      return;
    }
  } catch {
    res.writeHead(404).end();
    return;
  }
  fs.readFile(filePath, (err, content) => {
    if (err) {
      res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
      res.end("Not found");
      return;
    }

    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, {
      "Content-Type": MIME_TYPES[ext] || "application/octet-stream",
      "Cache-Control": "no-cache",
    });
    res.end(content);
  });
});

server.listen(PORT, "127.0.0.1", () => {
  console.log(`Arcane Table dev server running at http://127.0.0.1:${PORT}/`);
});
