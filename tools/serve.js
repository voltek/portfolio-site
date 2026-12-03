// Serves _site/ over http, so Lighthouse and the browser see the pages as GitHub Pages will (file:// skews both).
// Gzips text the way Pages does, so the weight Lighthouse reports is the real one. Local only; plain Node, no npm.
// Usage: node tools/build.js && node tools/serve.js        then open http://localhost:8080/
//        node tools/serve.js --port=3000
const http = require("http"), fs = require("fs"), path = require("path"), zlib = require("zlib");
const root = path.join(__dirname, "..", "_site");
const port = +((process.argv.find(a => a.startsWith("--port=")) || "").split("=")[1] || 8080);
const TYPES = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".json": "application/json",
  ".xml": "application/xml", ".txt": "text/plain; charset=utf-8", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg",
  ".webp": "image/webp", ".woff2": "font/woff2", ".pdf": "application/pdf", ".ico": "image/x-icon" };

if (!fs.existsSync(root)) { console.log("no _site/ yet: run node tools/build.js first"); process.exit(1); }
http.createServer((req, res) => {
  const [url, query] = req.url.split("?");
  let file; try { file = path.join(root, decodeURIComponent(url)); } catch (e) { res.writeHead(400).end(); return; }
  if (!file.startsWith(root)) { res.writeHead(403).end(); return; }
  // a folder without its slash moves to it, as on Pages (its page's relative links count from the folder)
  if (fs.existsSync(file) && fs.statSync(file).isDirectory()) {
    if (!url.endsWith("/")) { res.writeHead(301, { location: url + "/" + (query ? "?" + query : "") }).end(); return; }
    file = path.join(file, "index.html");
  }
  // a missing address gets the site's 404.html with status 404, as on Pages
  let status = 200;
  if (!fs.existsSync(file)) { status = 404; file = path.join(root, "404.html");
    if (!fs.existsSync(file)) { res.writeHead(404, { "content-type": "text/plain" }).end("404"); return; } }
  const ext = path.extname(file), type = TYPES[ext] || "application/octet-stream";
  let body = fs.readFileSync(file);
  // no-cache: the browser asks again on every load, so a rebuild shows without a forced reload (Pages itself caches
  // 10 minutes; Lighthouse measures with an empty cache either way)
  const headers = { "content-type": type, "cache-control": "no-cache" };
  if (/text|json|xml|svg|javascript/.test(type) && /gzip/.test(req.headers["accept-encoding"] || "")) {
    body = zlib.gzipSync(body); headers["content-encoding"] = "gzip";
  }
  res.writeHead(status, headers).end(body);
}).listen(port, () => console.log(`serving _site/ at http://localhost:${port}/  (Ctrl+C stops it)`));
