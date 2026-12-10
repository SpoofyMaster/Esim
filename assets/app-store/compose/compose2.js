// BleuSIM App Store screenshots, v2: dark navy, diagonal brand wedge, tilted phones, pop-out UI cards.
// Usage: node compose2.js [ids...]   -> ../final/v2/iphone-6.9-NN.png and iphone-6.3-NN.png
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

const W = 1320, H = 2868, SW = 1206, SH = 2622; // canvas, raw screenshot size

const LOGO = `<svg viewBox="0 0 64 64" width="100%" height="100%"><defs>
<radialGradient id="pl" cx="35%" cy="30%" r="80%"><stop offset="0" stop-color="#7FE0FF"/><stop offset=".45" stop-color="#1E7BFF"/><stop offset="1" stop-color="#0038B8"/></radialGradient></defs>
<circle cx="32" cy="34" r="20" fill="url(#pl)"/>
<path d="M6 44 C 16 30, 40 14, 58 12" stroke="#fff" stroke-width="4.5" fill="none" stroke-linecap="round" opacity=".95"/>
<circle cx="47" cy="15.5" r="5" fill="#FF3D9A"/></svg>`;

const css = `
@font-face{font-family:Sora;src:url(${SORA}) format('woff2');font-weight:100 900}
@font-face{font-family:Inter;src:url(${INTER}) format('woff2');font-weight:100 900}
*{margin:0;padding:0;box-sizing:border-box}
html,body{background:#030C24;overflow:hidden}
.root{position:absolute;left:0;top:0;height:${H}px;overflow:hidden;transform-origin:0 0;
  background:radial-gradient(70% 40% at 50% 18%,rgba(0,87,255,.28),rgba(3,12,36,0) 70%),#030C24}
.tex{position:absolute;inset:0;opacity:.5;background:
  repeating-linear-gradient(115deg,rgba(57,198,255,.045) 0 2px,transparent 2px 46px),
  radial-gradient(rgba(143,184,255,.10) 1.6px,transparent 1.8px) 0 0/38px 38px;
  -webkit-mask:linear-gradient(180deg,#000 0%,#000 55%,transparent 100%)}
.wedge{position:absolute;overflow:hidden}
.wedge .ph{position:absolute;inset:0;background-size:cover;background-position:center}
.wedge .tint{position:absolute;inset:0;background:linear-gradient(160deg,rgba(0,87,255,.55),rgba(57,198,255,.25) 60%,rgba(255,61,154,.18));mix-blend-mode:screen}
.wedge .dark{position:absolute;inset:0;background:linear-gradient(180deg,rgba(3,12,36,.0),rgba(3,12,36,.35))}
.edge{position:absolute;height:6px;background:linear-gradient(90deg,#39C6FF,#0057FF 60%,#FF3D9A);box-shadow:0 0 40px #39C6FF;transform-origin:0 50%}
.head{position:absolute;left:70px;right:70px;text-align:center;color:#fff;z-index:20}
.head h1{font-family:Sora;font-weight:800;font-size:122px;line-height:1.02;letter-spacing:-.035em;text-wrap:balance}
.head h1 .c{background:linear-gradient(90deg,#7FE6FF,#39C6FF 50%,#6FA8FF);-webkit-background-clip:text;background-clip:text;color:transparent}
.head p{font-family:Inter;font-weight:600;font-size:52px;line-height:1.28;color:#E6EEFF;margin-top:30px;text-wrap:balance}
.phone{position:absolute;border-radius:150px;padding:20px;background:#05070d;z-index:5;
  box-shadow:0 0 0 5px #2b3346,0 0 0 9px #0b0f18,0 0 0 11px #4a5570,0 70px 140px rgba(0,0,0,.65),0 0 180px rgba(0,87,255,.45)}
.phone .scr{width:100%;height:100%;border-radius:130px;overflow:hidden;position:relative;background:#F4F7FC}
.phone .scr img{position:absolute;left:0;top:0;width:100%}
.pop{position:absolute;overflow:hidden;z-index:12;border-radius:46px;background:#F4F7FC;
  box-shadow:0 0 0 4px rgba(57,198,255,.85),0 0 60px rgba(57,198,255,.55),0 50px 90px rgba(0,0,0,.6)}
.pop img{position:absolute}
.logo{display:flex;align-items:center;justify-content:center;gap:30px}
.logo .m{width:150px;height:150px}
.logo .w{font-family:Sora;font-weight:700;font-size:118px;letter-spacing:.02em;color:#fff}
.logo .w b{font-weight:700;color:#39C6FF}
.seal{position:absolute;z-index:14;border-radius:50%;display:flex;align-items:center;justify-content:center;
  background:radial-gradient(circle at 35% 30%,#2b8cff,#0046d6 70%);box-shadow:0 0 0 10px rgba(57,198,255,.25),0 0 0 22px rgba(3,12,36,.6),0 0 90px rgba(57,198,255,.7)}
`;

// Screen inside a phone, optionally scrolled (offset in raw px)
const phone = ({ x, y, w, shot, off = 0, tf = '' }) => {
  const h = Math.round(w * 2.13);
  const inner = w - 40;
  const k = inner / SW;
  return `<div class="phone" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px;transform:${tf}">
  <div class="scr"><img src="${file(shot)}" style="top:${-off * k}px"></div></div>`;
};
// Pop-out crop of a raw screenshot region [cx,cy,cw,ch] shown at width w
const pop = ({ shot, c: [cx, cy, cw, ch], x, y, w, tf = '', r = 46 }) => {
  const k = w / cw;
  return `<div class="pop" style="left:${x}px;top:${y}px;width:${w}px;height:${Math.round(ch * k)}px;transform:${tf};border-radius:${r}px">
  <img src="${file(shot)}" style="width:${SW * k}px;left:${-cx * k}px;top:${-cy * k}px"></div>`;
};
const wedge = ({ img, poly, flip = false }) => `<div class="wedge" style="inset:0;clip-path:polygon(${poly})">
  <div class="ph" style="background-image:url(${file(img)});${flip ? 'transform:scaleX(-1)' : ''}"></div><div class="tint"></div><div class="dark"></div></div>`;
const head = (top, h, p) => `<div class="head" style="top:${top}px"><h1>${h}</h1>${p ? `<p>${p}</p>` : ''}</div>`;
const page = (w, body) => `<!doctype html><html><head><style>${css}</style></head><body>
<div class="root" id="r" style="width:${w}px"><div class="tex"></div>${body}</div></body></html>`;

const R = {
  home: 'raw/01-home.png', plans: 'raw/02-plans-japan.png', search: 'raw/03-search.png',
  how: 'raw/04-how.png', credits: 'raw/05-credits-clean.png', regional: 'raw/06-regional.png',
};

// ---- Slides 1+2: one panorama 2640 wide, split in two ----
const pano = page(2 * W, `
${wedge({ img: 'art/v2-lake.png', poly: '0 62%, 100% 30%, 100% 100%, 0 100%' })}
<div style="position:absolute;top:250px;left:0;width:${W}px;z-index:20">
  <div class="logo"><div class="m">${LOGO}</div><div class="w">BLEU<b>SIM</b></div></div>
  <div class="head" style="top:230px;position:absolute"><p style="font-size:56px;color:#BFD6FF">One planet. Endless connections.</p></div>
</div>
${phone({ x: 470, y: 820, w: 1060, shot: R.home, tf: 'perspective(3000px) rotateY(-14deg) rotateZ(-9deg)' })}
${pop({ shot: R.regional, c: [40, 215, 1166, 900], x: 1420, y: 900, w: 1080, tf: 'rotateZ(-3deg)' })}
<div class="head" style="top:2230px;left:${W + 250}px;right:50px"><h1><span class="c">Stay connected</span></h1>
<p>in 190+ destinations, with local, regional and global plans.</p></div>
`);

const slides = {
  '03': page(W, `
${wedge({ img: 'art/v2-coast.png', poly: '0 48%, 100% 70%, 100% 100%, 0 100%' })}
${head(170, '<span class="c">Simple</span> data plans', 'Pick the data and days your trip needs.')}
${phone({ x: 235, y: 820, w: 850, shot: R.plans })}
${pop({ shot: R.plans, c: [60, 1077, 527, 643], x: 50, y: 1560, w: 560, tf: 'rotateZ(-4deg)' })}
${pop({ shot: R.plans, c: [627, 1158, 514, 562], x: 720, y: 1790, w: 540, tf: 'rotateZ(4deg)' })}
`),
  '04': page(W, `
${wedge({ img: 'art/v2-wing.png', poly: '0 0, 100% 0, 100% 22%, 0 50%', flip: true })}
${head(170, 'See the <span class="c">full price</span>', 'The total is always shown before you pay.')}
${phone({ x: 235, y: 820, w: 850, shot: R.plans, tf: 'none' })}
<div style="position:absolute;inset:0;z-index:8;background:linear-gradient(180deg,rgba(3,12,36,0) 30%,rgba(3,12,36,.55) 52%,rgba(3,12,36,.55))"></div>
<div class="seal" style="left:400px;top:1330px;width:520px;height:520px">
 <svg viewBox="0 0 100 100" width="62%"><circle cx="50" cy="50" r="44" fill="none" stroke="#fff" stroke-width="5"/><path d="M29 52 L44 66 L72 36" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/></svg></div>
${pop({ shot: R.plans, c: [40, 2130, 1126, 380], x: 60, y: 2040, w: 1200, r: 50 })}
`),
  '05': page(W, `
${wedge({ img: 'art/v2-lake.png', poly: '0 72%, 100% 42%, 100% 100%, 0 100%', flip: true })}
${head(170, '<span class="c">190+</span> destinations', 'Find your country, region or city in seconds.')}
${phone({ x: 340, y: 860, w: 860, shot: R.search, tf: 'perspective(3000px) rotateY(12deg) rotateZ(4deg)' })}
${pop({ shot: R.search, c: [40, 300, 1126, 1000], x: 40, y: 1420, w: 860, tf: 'rotateZ(-3deg)' })}
`),
  '06': page(W, `
${wedge({ img: 'art/v2-wing.png', poly: '0 40%, 100% 64%, 100% 100%, 0 100%' })}
${head(170, 'Install in <span class="c">about a minute</span>', 'Scan the QR code or install in one tap on iPhone.')}
${phone({ x: 330, y: 900, w: 820, shot: R.how })}
${pop({ shot: R.how, c: [60, 611, 1086, 302], x: 70, y: 1230, w: 900, tf: 'rotateZ(-3deg)' })}
${pop({ shot: R.how, c: [60, 953, 1086, 354], x: 350, y: 1680, w: 900, tf: 'rotateZ(2deg)' })}
${pop({ shot: R.how, c: [60, 1347, 1086, 362], x: 90, y: 2190, w: 900, tf: 'rotateZ(-2deg)' })}
`),
  '07': page(W, `
${wedge({ img: 'art/v2-coast.png', poly: '0 30%, 100% 55%, 100% 100%, 0 100%', flip: true })}
${head(170, 'Earn <span class="c">2% back</span>', 'BleuSIM credits on every plan, for your next trip.')}
${phone({ x: 235, y: 860, w: 850, shot: R.credits, tf: 'perspective(3000px) rotateY(-10deg) rotateZ(-3deg)' })}
${pop({ shot: R.credits, c: [60, 631, 1086, 870], x: 330, y: 1700, w: 940, tf: 'rotateZ(3deg)' })}
`),
  '08': page(W, `
<div style="position:absolute;left:0;right:0;top:420px;bottom:0;background:url(${file('art/v2-chips.png')}) center top/cover;
  -webkit-mask:linear-gradient(180deg,transparent 0,#000 14%)"></div>
<div id="chiplbl" style="position:absolute;left:0;width:${W}px;top:1870px;text-align:center;font-family:Sora;font-weight:800;font-size:116px;color:#fff;letter-spacing:-.02em;text-shadow:0 0 40px #39C6FF,0 0 80px #0057FF;z-index:9">eSIM</div>
${head(170, '<span class="c">Keep</span> your number', 'Your usual SIM keeps calls and texts. BleuSIM handles your data abroad.')}
`),
};

(async () => {
  const want = process.argv.slice(2);
  const on = (id) => !want.length || want.includes(id);
  const browser = await chromium.launch({ channel: 'chrome' });
  const pg = await browser.newPage();
  const tmp = path.join(__dirname, '.render.html');
  const load = async (html, w) => {
    await pg.setViewportSize({ width: w, height: H });
    fs.writeFileSync(tmp, html);
    await pg.goto('file://' + tmp, { waitUntil: 'load' });
    await pg.evaluate(() => document.fonts.ready);
    await pg.waitForTimeout(400);
  };
  const shoot = async (id, clipX) => {
    for (const [name, s] of [['6.9', 1], ['6.3', SW / W]]) {
      await pg.evaluate((s) => { document.getElementById('r').style.transform = `scale(${s})`; }, s);
      await pg.screenshot({ path: path.join(OUT, `iphone-${name}-${id}.png`),
        clip: { x: clipX * s, y: 0, width: Math.round(W * s), height: Math.round(H * s) } });
    }
    await pg.evaluate(() => { document.getElementById('r').style.transform = ''; });
    console.log('wrote', id);
  };
  if (on('01') || on('02')) { await load(pano, 2 * W); await shoot('01', 0); await shoot('02', W); }
  for (const [id, html] of Object.entries(slides)) if (on(id)) { await load(html, W); await shoot(id, 0); }
  await browser.close();
})();
