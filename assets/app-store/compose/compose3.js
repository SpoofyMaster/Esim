// BleuSIM App Store creative assets (Header, Search Results, universal), v2 style.
// Usage: node compose3.js   -> ../final/v2/{header-3840x1646,search-results-3840x2560,search-results-1920x1280,universal-5244x2950}.png
const path = require('path');
const fs = require('fs');
const { chromium } = require('@playwright/test');

const ROOT = path.resolve(__dirname, '..');
const WEB = path.resolve(ROOT, '../../apps/web/out/_next/static/media');
const OUT = path.join(ROOT, 'final', 'v2');
fs.mkdirSync(OUT, { recursive: true });
const font = (re) => 'file://' + path.join(WEB, fs.readdirSync(WEB).find((n) => re.test(n)));
const SORA = font(/^sora-latin-wght-normal.*\.woff2$/);
const INTER = font(/^inter-latin-wght-normal.*\.woff2$/);
const file = (p) => 'file://' + path.join(ROOT, p);

const LOGO = `<svg viewBox="0 0 64 64" width="100%" height="100%"><defs>
<radialGradient id="pl" cx="35%" cy="30%" r="80%"><stop offset="0" stop-color="#7FE0FF"/><stop offset=".45" stop-color="#1E7BFF"/><stop offset="1" stop-color="#0038B8"/></radialGradient></defs>
<circle cx="32" cy="34" r="20" fill="url(#pl)"/>
<path d="M6 44 C 16 30, 40 14, 58 12" stroke="#fff" stroke-width="4.5" fill="none" stroke-linecap="round" opacity=".95"/>
<circle cx="47" cy="15.5" r="5" fill="#FF3D9A"/></svg>`;

// Apple safe areas (key content must stay inside)
const ASSETS = [
  { out: 'header-3840x1646.png', w: 3840, h: 1646, safe: [1097, 493, 1646, 661] },
  { out: 'search-results-3840x2560.png', w: 3840, h: 2560, safe: [836, 765, 2168, 1030] },
  { out: 'universal-5244x2950.png', w: 5244, h: 2950, safe: [1921, 660, 1402, 962] },
];

const html = ({ w, h, safe: [sx, sy, sw, sh] }) => {
  const u = sh / 1000; // unit scales with safe height
  const narrow = sw / sh < 1.8;
  const tw = narrow ? sw * 0.52 : sw * 0.5; // text column width
  const ph = sh * 1.08, pw = ph / 2.13; // centre phone
  const pcx = sx + tw + (sw - tw) / 2 - (narrow ? pw * 0.12 : 0); // phone group centre x
  const phone = (shot, cx, cy, scale, tf, z) => {
    const W = pw * scale, H = ph * scale, pad = W * 0.022;
    return `<div class="phone" style="left:${cx - W / 2}px;top:${cy - H / 2}px;width:${W}px;height:${H}px;padding:${pad}px;border-radius:${W * 0.16}px;transform:${tf};z-index:${z};
      box-shadow:0 0 0 ${W * .006}px #2b3346,0 0 0 ${W * .011}px #0b0f18,0 0 0 ${W * .014}px #4a5570,0 ${W * .08}px ${W * .16}px rgba(0,0,0,.65),0 0 ${W * .2}px rgba(0,87,255,.5)">
      <div class="scr" style="border-radius:${W * 0.14}px"><img src="${file(shot)}"></div></div>`;
  };
  const cy = sy + sh / 2;
  const gap = pw * (narrow ? 0.62 : 0.78);
  return `<!doctype html><html><head><style>
@font-face{font-family:Sora;src:url(${SORA}) format('woff2');font-weight:100 900}
@font-face{font-family:Inter;src:url(${INTER}) format('woff2');font-weight:100 900}
*{margin:0;padding:0;box-sizing:border-box}
html,body{background:#030C24;overflow:hidden}
.root{position:absolute;left:0;top:0;width:${w}px;height:${h}px;overflow:hidden;
  background:radial-gradient(45% 55% at ${(pcx / w) * 100}% 50%,rgba(0,87,255,.35),rgba(3,12,36,0) 70%),#030C24}
.tex{position:absolute;inset:0;opacity:.55;background:
  repeating-linear-gradient(115deg,rgba(57,198,255,.045) 0 ${3 * u}px,transparent ${3 * u}px ${60 * u}px),
  radial-gradient(rgba(143,184,255,.10) ${2.2 * u}px,transparent ${2.5 * u}px) 0 0/${50 * u}px ${50 * u}px}
.wedge{position:absolute;inset:0;clip-path:polygon(0 78%,100% 38%,100% 100%,0 100%)}
.wedge .ph{position:absolute;inset:0;background:url(${file('art/v2-lake.png')}) center 70%/cover}
.wedge .tint{position:absolute;inset:0;background:linear-gradient(160deg,rgba(0,87,255,.55),rgba(57,198,255,.25) 60%,rgba(255,61,154,.18));mix-blend-mode:screen}
.wedge .dk{position:absolute;inset:0;background:linear-gradient(90deg,rgba(3,12,36,.55),rgba(3,12,36,.1) 60%)}
.phone{position:absolute;background:#05070d}
.phone .scr{width:100%;height:100%;overflow:hidden;background:#F4F7FC}
.phone .scr img{width:100%;display:block}
.txt{position:absolute;left:${sx}px;top:${sy}px;width:${tw}px;height:${sh}px;display:flex;flex-direction:column;justify-content:center;color:#fff;z-index:20}
.logo{display:flex;align-items:center;gap:${22 * u}px;margin-bottom:${50 * u}px}
.logo .m{width:${110 * u}px;height:${110 * u}px}
.logo .w{font-family:Sora;font-weight:700;font-size:${84 * u}px;letter-spacing:.02em}.logo .w b{color:#39C6FF}
h1{font-family:Sora;font-weight:800;font-size:${(narrow ? 92 : 124) * u}px;line-height:1.02;letter-spacing:-.035em;text-wrap:balance}
h1 .c{background:linear-gradient(90deg,#7FE6FF,#39C6FF 50%,#6FA8FF);-webkit-background-clip:text;background-clip:text;color:transparent}
.sub{font-family:Inter;font-weight:600;font-size:${46 * u}px;line-height:1.3;color:#D6E4FF;margin-top:${36 * u}px;text-wrap:balance}
</style></head><body><div class="root"><div class="tex"></div>
<div class="wedge"><div class="ph"></div><div class="tint"></div><div class="dk"></div></div>
<div class="txt"><div class="logo"><div class="m">${LOGO}</div><div class="w">BLEU<b>SIM</b></div></div>
<h1>Travel eSIM for <span class="c">190+ destinations</span></h1>
<div class="sub">Install in about a minute. Connect when you land.</div></div>
${narrow ? '' : phone('raw/02-plans-japan.png', pcx - gap, cy + ph * 0.06, 0.86, 'perspective(4000px) rotateY(18deg) rotateZ(-6deg)', 3)}
${phone('raw/03-search.png', pcx + gap * (narrow ? 0.95 : 1), cy + ph * 0.06, 0.86, 'perspective(4000px) rotateY(-18deg) rotateZ(6deg)', 3)}
${phone('raw/01-home.png', pcx, cy, 1, 'none', 5)}
</div></body></html>`;
};

(async () => {
  const browser = await chromium.launch({ channel: 'chrome' });
  const pg = await browser.newPage();
  const tmp = path.join(__dirname, '.render.html');
  for (const a of ASSETS) {
    await pg.setViewportSize({ width: a.w, height: a.h });
    fs.writeFileSync(tmp, html(a));
    await pg.goto('file://' + tmp, { waitUntil: 'load' });
    await pg.evaluate(() => document.fonts.ready);
    await pg.waitForTimeout(400);
    await pg.screenshot({ path: path.join(OUT, a.out) });
    console.log('wrote', a.out);
  }
  await browser.close();
})();
