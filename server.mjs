// Small static server for the prototypes. Deploys to Railway as-is: `npm run build && npm start`.
import http from "node:http";
import fs from "node:fs";
import path from "node:path";

const dist = path.join(path.dirname(new URL(import.meta.url).pathname), "dist");
const port = Number(process.env.PORT) || 3000;
const types = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8",
  ".woff2": "font/woff2", ".woff": "font/woff", ".svg": "image/svg+xml", ".png": "image/png", ".json": "application/json",
};

// Each app is a single page: anything under /android/ or /dashboard/ gets that app's shell.
const shellFor = (p) => (p.startsWith("/android") ? "android/index.html" : p.startsWith("/dashboard") ? "dashboard/index.html" : "index.html");

http
  .createServer((req, res) => {
    const url = new URL(req.url, "http://localhost");
    if (url.pathname === "/health") {
      res.writeHead(200, { "content-type": "application/json" });
      return res.end(JSON.stringify({ ok: true }));
    }
    let file = path.normalize(path.join(dist, decodeURIComponent(url.pathname)));
    if (!file.startsWith(dist)) { res.writeHead(400); return res.end(); }
    const isAsset = url.pathname.startsWith("/assets/");
    if (!isAsset || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
      if (isAsset) { res.writeHead(404); return res.end("Not found"); }
      file = path.join(dist, shellFor(url.pathname));
    }
    res.writeHead(200, {
      "content-type": types[path.extname(file)] || "application/octet-stream",
      // Hashed assets are immutable; HTML is always revalidated so new builds show up.
      "cache-control": isAsset ? "public, max-age=31536000, immutable" : "no-cache",
    });
    fs.createReadStream(file).pipe(res);
  })
  .listen(port, () => console.log(`Maziwa Bora prototypes on http://localhost:${port}`));
