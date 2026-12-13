// Decorative, clearly non-photographic blog cover in BleuSIM colours (brief 14, B6: no AI photo of a real place).
// Usage: node scripts/blog-cover.cjs <file-name-without-ext> "<Kicker, e.g. Morocco · Get connected>" "<Short title>"
// Writes public/media/blog/<name>.webp (1600x900) and public/media/blog/og/<name>.jpg (1200x630).
const sharp = require("/Users/spoofy/Projects/Esim-pr1/node_modules/.pnpm/sharp@0.35.5_@types+node@22.20.7/node_modules/sharp");
const [name, kicker, title, mode] = process.argv.slice(2);
const card = mode === "card";
if (!name || !kicker || !title || !/^[a-z0-9-]+$/.test(name)) { console.error("usage: node scripts/blog-cover.cjs <name> <kicker> <title>"); process.exit(2); }
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
// wrap title to max ~22 chars per line, 3 lines
const words = title.split(" "); const lines = []; let cur = "";
for (const w of words) { if ((cur + " " + w).trim().length > 22 && cur) { lines.push(cur); cur = w; } else cur = (cur + " " + w).trim(); }
if (cur) lines.push(cur);
const L = lines.slice(0, 3);
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="900" viewBox="0 0 1600 900">
<defs>
 <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#050b24"/><stop offset="1" stop-color="#0b1a4a"/></linearGradient>
 <linearGradient id="wedge" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1f6bff"/><stop offset="1" stop-color="#0a3bd6"/></linearGradient>
 <radialGradient id="glow" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#3aa0ff" stop-opacity=".55"/><stop offset="1" stop-color="#3aa0ff" stop-opacity="0"/></radialGradient>
 <radialGradient id="planet" cx="0.35" cy="0.3" r="0.8"><stop offset="0" stop-color="#7cc4ff"/><stop offset=".45" stop-color="#1f6bff"/><stop offset="1" stop-color="#06134a"/></radialGradient>
</defs>
<rect width="1600" height="900" fill="url(#bg)"/>
<polygon points="1050,0 1600,0 1600,900 700,900" fill="url(#wedge)" opacity=".9"/>
<circle cx="1220" cy="450" r="330" fill="url(#glow)"/>
<circle cx="1220" cy="450" r="190" fill="url(#planet)"/>
<ellipse cx="1220" cy="450" rx="330" ry="95" fill="none" stroke="#7fe3ff" stroke-width="5" opacity=".9" transform="rotate(-18 1220 450)"/>
<circle cx="1516" cy="355" r="14" fill="#ff3ea5"/><circle cx="1516" cy="355" r="30" fill="#ff3ea5" opacity=".25"/>
${Array.from({length:40},(_,i)=>{const x=(i*397)%1000+20,y=(i*211)%880+10;return `<circle cx="${x}" cy="${y}" r="${i%5?1.4:2.4}" fill="#fff" opacity="${i%3?.35:.7}"/>`}).join("")}
<text x="110" y="300" font-family="Helvetica Neue, Arial, sans-serif" font-size="34" font-weight="700" letter-spacing="5" fill="#7fe3ff">${esc(kicker.toUpperCase())}</text>
${L.map((l,i)=>`<text x="106" y="${400+i*96}" font-family="Helvetica Neue, Arial, sans-serif" font-size="84" font-weight="700" fill="#ffffff">${esc(l)}</text>`).join("")}
<text x="110" y="820" font-family="Helvetica Neue, Arial, sans-serif" font-size="30" font-weight="700" letter-spacing="6" fill="#ffffff" opacity=".85">BLEU<tspan fill="#7fb6ff">SIM</tspan></text>
</svg>`;
(async () => {
  const buf = Buffer.from(svg);
  if (card) { await sharp(buf).resize(1200, 900, { fit: "cover", position: "left" }).webp({ quality: 80 }).toFile(`public/media/blog/${name}.webp`); console.log(`public/media/blog/${name}.webp`); return; }
  await sharp(buf).webp({ quality: 80 }).toFile(`public/media/blog/${name}.webp`);
  await sharp(buf).resize(1200, 630, { fit: "cover" }).jpeg({ quality: 82, mozjpeg: true }).toFile(`public/media/blog/og/${name}.jpg`);
  console.log(`public/media/blog/${name}.webp`);
})();
