// Next 16's static export writes a page's segment data nested (bn/__next.$d$lang/__PAGE__.txt), but the
// client router requests it under a flat, dot-joined name (bn/__next.$d$lang.__PAGE__.txt). A static host
// serves files exactly as they are, so every prefetch of that segment 404s. This copies each nested segment
// file to the flat name next to its folder. Run after `next build` (npm run build does it).
import { copyFileSync, existsSync, readdirSync, statSync } from "node:fs";
import { join, relative, sep } from "node:path";

const root = process.argv[2] || "out";
let copied = 0;

const filesIn = (dir) =>
  readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    return statSync(p).isDirectory() ? filesIn(p) : [p];
  });

const walk = (dir) => {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (!statSync(p).isDirectory()) continue;
    if (!name.startsWith("__next.")) {
      walk(p);
      continue;
    }
    for (const file of filesIn(p)) {
      if (!file.endsWith(".txt")) continue;
      const flat = join(dir, relative(dir, file).split(sep).join("."));
      if (!existsSync(flat)) {
        copyFileSync(file, flat);
        copied++;
      }
    }
  }
};

if (!existsSync(root)) {
  console.error(`flatten-segments: ${root} not found; run next build first`);
  process.exit(1);
}
walk(root);
console.log(`flatten-segments: ${copied} segment files copied to the names the client requests`);
