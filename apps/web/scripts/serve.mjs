// A tiny static server for the exported site: `npm run build && npm run preview`.
// No dependencies; serves out/ with trailing-slash folders, the 404 page and correct types.
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { extname, join, normalize, resolve } from "node:path";

const root = resolve(process.argv[2] ?? "out");
const port = Number(process.argv[3] ?? 4321);
const TYPES = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8", ".json": "application/json; charset=utf-8", ".webmanifest": "application/manifest+json",
  ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp", ".ico": "image/x-icon",
  ".woff2": "font/woff2", ".txt": "text/plain; charset=utf-8", ".mp4": "video/mp4",
};

async function find(path) {
  const file = normalize(join(root, decodeURIComponent(path.split("?")[0])));
  if (!file.startsWith(root)) return null;
  for (const candidate of [file, join(file, "index.html"), `${file}.html`]) {
    try {
      if ((await stat(candidate)).isFile()) return candidate;
    } catch {
      /* try the next */
    }
  }
  return null;
}

createServer(async (req, res) => {
  const url = req.url ?? "/";
  if (url === "/" || url.startsWith("/?")) {
    res.writeHead(307, { Location: "/bn/" }).end();
    return;
  }
  const file = await find(url);
  if (!file) {
    const nf = await find("/404.html");
    res.writeHead(404, { "Content-Type": TYPES[".html"] }).end(nf ? await readFile(nf) : "Not found");
    return;
  }
  res.writeHead(200, { "Content-Type": TYPES[extname(file)] ?? "application/octet-stream", "Cache-Control": "no-cache" }).end(await readFile(file));
}).listen(port, "127.0.0.1", () => console.log(`Sotorko preview on http://127.0.0.1:${port}/bn/`));
