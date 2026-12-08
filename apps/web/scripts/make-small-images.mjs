// Mobile-sized copies (640 px wide) of every *-1200.webp in public/media, so phones don't download 1200 px
// images (SEO mission T8: responsive images). Idempotent: existing files are kept.
import { readdirSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
const require = createRequire(join(process.cwd(), "../../node_modules/.pnpm/sharp@0.35.5_@types+node@22.20.7/node_modules/sharp/package.json"));
const sharp = require("sharp");
const dir = join(dirname(fileURLToPath(import.meta.url)), "../public/media");
let n = 0;
for (const f of readdirSync(dir).filter((x) => x.endsWith("-1200.webp"))) {
  const out = join(dir, f.replace(/-1200\.webp$/, "-640.webp"));
  if (existsSync(out)) continue;
  await sharp(join(dir, f)).resize({ width: 640 }).webp({ quality: 78 }).toFile(out);
  n++;
}
console.log(`${n} image(s) written`);
