// Renders the App Store screenshots and creative assets for BleuSIM.
// Usage: node compose.js   (outputs to ../final)
const path = require('path');
const fs = require('fs');
const { chromium } = require('@playwright/test');

const ROOT = path.resolve(__dirname, '..');
const WEB = path.resolve(ROOT, '../../apps/web/out/_next/static/media');
const OUT = path.join(ROOT, 'final');
fs.mkdirSync(OUT, { recursive: true });

const font = (re) => {
  const f = fs.readdirSync(WEB).find((n) => re.test(n));
  return 'file://' + path.join(WEB, f);
};
const SORA = font(/^sora-latin-wght-normal.*\.woff2$/);
const INTER = font(/^inter-latin-wght-normal.*\.woff2$/);
const file = (p) => 'file://' + path.join(ROOT, p);

const LOGO = `<svg viewBox="0 0 64 64" width="100%" height="100%"><defs>
<radialGradient id="pl" cx="35%" cy="30%" r="80%"><stop offset="0" stop-color="#7FE0FF"/><stop offset=".45" stop-color="#1E7BFF"/><stop offset="1" stop-color="#0038B8"/></radialGradient></defs>
<circle cx="32" cy="34" r="20" fill="url(#pl)"/>
<path d="M6 44 C 16 30, 40 14, 58 12" stroke="#fff" stroke-width="4.5" fill="none" stroke-linecap="round" opacity=".95"/>
<circle cx="47" cy="15.5" r="5" fill="#FF3D9A"/></svg>`;

const base = `
@font-face{font-family:Sora;src:url(${SORA}) format('woff2');font-weight:100 900}
@font-face{font-family:Inter;src:url(${INTER}) format('woff2');font-weight:100 900}
*{margin:0;padding:0;box-sizing:border-box}
html,body{background:#020B1F;overflow:hidden}
.c{background:linear-gradient(92deg,#7FE6FF 0%,#39C6FF 45%,#8FB8FF 100%);-webkit-background-clip:text;background-clip:text;color:transparent}
.phone{position:absolute;border-radius:150px;padding:22px;background:linear-gradient(145deg,#3a4458,#0b1020 40%,#1b2233 70%,#4a5368);
  box-shadow:0 0 0 3px rgba(255,255,255,.10) inset,0 60px 120px rgba(0,0,0,.55),0 0 160px rgba(57,198,255,.30)}
.phone .scr{width:100%;height:100%;border-radius:128px;overflow:hidden;background:#F4F7FC}
.phone .scr img{width:100%;display:block}
`;

// ---------- Screenshots (designed at 1320x2868) ----------
const slides = [
  { id: '01', bg: 'art/bg2.png', flip: false, shot: 'raw/01-home.png', logo: true,
    eyebrow: 'Travel eSIM', h: 'Travel data, ready <span class="c">before you land</span>' },
  { id: '02', bg: 'art/bg3.png', flip: true, shot: 'raw/03-search.png',
    eyebrow: '190+ destinations', h: 'Wherever you go, <span class="c">stay connected</span>' },
  { id: '03', bg: 'art/bg1.png', flip: false, shot: 'raw/02-plans-japan.png',
    eyebrow: 'Simple plans', h: 'Pick the data <span class="c">your trip needs</span>' },
  { id: '04', bg: 'art/bg2.png', flip: true, shot: 'raw/04-how.png',
    eyebrow: 'Easy setup', h: 'Ready to go <span class="c">in a minute</span>' },
  { id: '05', bg: 'art/bg3.png', flip: false, shot: 'raw/05-credits-clean.png',
    eyebrow: 'BleuSIM credits', h: 'Earn credits <span class="c">on every plan</span>' },
];

const slideHTML = (s) => `<!doctype html><html><head><style>${base}
.root{position:absolute;left:0;top:0;width:1320px;height:2868px;overflow:hidden;transform-origin:0 0}
.bg{position:absolute;inset:0;background:url(${file(s.bg)}) center bottom/cover;${s.flip ? 'transform:scaleX(-1);' : ''}}
.shade{position:absolute;inset:0;background:linear-gradient(180deg,rgba(2,11,31,.55) 0%,rgba(2,11,31,0) 32%)}
.top{position:absolute;left:90px;right:90px;top:${s.logo ? 150 : 190}px;text-align:center;color:#fff}
.logo{display:flex;align-items:center;justify-content:center;gap:22px;margin-bottom:56px}
.logo .m{width:92px;height:92px}
.logo .w{font-family:Sora;font-weight:600;font-size:54px;letter-spacing:.08em;color:#fff}
.logo .w b{font-weight:400;color:#39C6FF}
.eb{font-family:Inter;font-weight:600;font-size:36px;letter-spacing:.22em;text-transform:uppercase;color:#8FE3FF;margin-bottom:34px}
h1{font-family:Sora;font-weight:700;font-size:${s.logo ? 112 : 120}px;line-height:1.06;letter-spacing:-.03em;text-wrap:balance}
</style></head><body><div class="root" id="r">
<div class="bg"></div><div class="shade"></div>
<div class="top">
${s.logo ? `<div class="logo"><div class="m">${LOGO}</div><div class="w">BLEU<b>SIM</b></div></div>` : ''}
<div class="eb">${s.eyebrow}</div><h1>${s.h}</h1></div>
<div class="phone" style="left:${(1320 - 904) / 2}px;top:${s.logo ? 930 : 880}px;width:904px;height:1918px"><div class="scr"><img src="${file(s.shot)}"></div></div>
</div></body></html>`;

// ---------- Header 3840x1646 (art only, focal ring inside safe area) ----------
const headerHTML = `<!doctype html><html><head><style>${base}
.root{position:absolute;inset:0;width:3840px;height:1646px;background:url(${file('art/header.png')}) center/cover}
</style></head><body><div class="root"></div></body></html>`;

// ---------- Search results 3840x2560 (safe area 2168x1030 at 836,765) ----------
const srPhones = ['raw/01-home.png', 'raw/02-plans-japan.png', 'raw/04-how.png'];
const searchHTML = `<!doctype html><html><head><style>${base}
.root{position:absolute;inset:0;width:3840px;height:2560px;overflow:hidden}
.bg{position:absolute;inset:0;background:url(${file('art/search-bg.png')}) center/cover}
.shade{position:absolute;inset:0;background:radial-gradient(60% 55% at 50% 50%,rgba(2,11,31,.35),rgba(2,11,31,0) 70%)}
.txt{position:absolute;left:836px;top:765px;width:980px;height:1030px;display:flex;flex-direction:column;justify-content:center;color:#fff}
.logo{display:flex;align-items:center;gap:26px;margin-bottom:54px}
.logo .m{width:110px;height:110px}.logo .w{font-family:Sora;font-weight:600;font-size:64px;letter-spacing:.08em}.logo .w b{font-weight:400;color:#39C6FF}
h1{font-family:Sora;font-weight:700;font-size:118px;line-height:1.05;letter-spacing:-.03em;text-wrap:balance}
.sub{font-family:Inter;font-weight:500;font-size:46px;line-height:1.35;color:#C9DBFF;margin-top:44px}
.ph{position:absolute}
</style></head><body><div class="root">
<div class="bg"></div><div class="shade"></div>
<div class="txt"><div class="logo"><div class="m">${LOGO}</div><div class="w">BLEU<b>SIM</b></div></div>
<h1>Travel eSIM data in <span class="c">190+ destinations</span></h1>
<div class="sub">Pick a plan, install in a minute, connect when you land.</div></div>
${srPhones.map((p, i) => {
  const w = 470, h = 998, x = 1860 + i * 330, y = 765 + (i === 1 ? 0 : 32);
  return `<div class="phone ph" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px;padding:12px;border-radius:80px;z-index:${i === 1 ? 3 : 2};${i === 1 ? '' : 'transform:scale(.94)'}"><div class="scr" style="border-radius:68px"><img src="${file(p)}"></div></div>`;
}).join('')}
</div></body></html>`;

(async () => {
  const browser = await chromium.launch({ channel: 'chrome' });
  const page = await browser.newPage();
  const only = process.argv[2];
  const render = async (html, w, h, out, scale = 1) => {
    await page.setViewportSize({ width: w, height: h });
    const tmp = path.join(__dirname, '.render.html');
    fs.writeFileSync(tmp, html);
    await page.goto('file://' + tmp, { waitUntil: 'load' });
    if (scale !== 1) await page.evaluate((s) => { document.getElementById('r').style.transform = `scale(${s})`; }, scale);
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(300);
    await page.screenshot({ path: path.join(OUT, out), type: 'png', omitBackground: false });
    console.log('wrote', out);
  };
  if (!only || only === 'shots') for (const s of slides) {
    await render(slideHTML(s), 1320, 2868, `iphone-6.9-${s.id}.png`);
    await render(slideHTML(s), 1206, 2622, `iphone-6.3-${s.id}.png`, 1206 / 1320);
  }
  if (!only || only === 'header') await render(headerHTML, 3840, 1646, 'header-3840x1646.png');
  if ((!only || only === 'search') && fs.existsSync(path.join(ROOT, 'art/search-bg.png'))) await render(searchHTML, 3840, 2560, 'search-results-3840x2560.png');
  await browser.close();
})();
