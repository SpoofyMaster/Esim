// BleuSIM app icon, v2 (1024x1024, opaque, square corners: iOS applies the mask).
// Usage: node icon.js  -> ../final/v2/app-icon-1024.png
const path = require('path');
const { chromium } = require('@playwright/test');
const OUT = path.resolve(__dirname, '../final/v2/app-icon-1024.png');

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024">
<defs>
  <radialGradient id="bg" cx="38%" cy="30%" r="85%">
    <stop offset="0" stop-color="#1650E8"/><stop offset=".45" stop-color="#0A2B8C"/><stop offset="1" stop-color="#030C24"/></radialGradient>
  <radialGradient id="planet" cx="34%" cy="28%" r="78%">
    <stop offset="0" stop-color="#9BEBFF"/><stop offset=".28" stop-color="#39C6FF"/><stop offset=".62" stop-color="#0057FF"/><stop offset="1" stop-color="#062A8F"/></radialGradient>
  <radialGradient id="halo" cx="50%" cy="50%" r="50%">
    <stop offset=".55" stop-color="#39C6FF" stop-opacity=".45"/><stop offset="1" stop-color="#39C6FF" stop-opacity="0"/></radialGradient>
  <radialGradient id="node" cx="40%" cy="35%" r="65%">
    <stop offset="0" stop-color="#FF8CC4"/><stop offset=".5" stop-color="#FF3D9A"/><stop offset="1" stop-color="#D81B78"/></radialGradient>
  <radialGradient id="nodeGlow" cx="50%" cy="50%" r="50%">
    <stop offset="0" stop-color="#FF3D9A" stop-opacity=".8"/><stop offset="1" stop-color="#FF3D9A" stop-opacity="0"/></radialGradient>
  <linearGradient id="ringBack" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="#BFEFFF" stop-opacity=".25"/><stop offset="1" stop-color="#BFEFFF" stop-opacity=".55"/></linearGradient>
  <linearGradient id="ringFront" x1="0" y1="1" x2="1" y2="0">
    <stop offset="0" stop-color="#FFFFFF"/><stop offset=".7" stop-color="#E6F7FF"/><stop offset="1" stop-color="#FFFFFF"/></linearGradient>
  <clipPath id="front"><rect x="-200" y="512" width="1424" height="700"/></clipPath>
  <clipPath id="back"><rect x="-200" y="-200" width="1424" height="712"/></clipPath>
  <filter id="soft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="18"/></filter>
</defs>
<rect width="1024" height="1024" fill="url(#bg)"/>
<!-- faint stars -->
<g fill="#CFE6FF">
  <circle cx="160" cy="190" r="4" opacity=".7"/><circle cx="840" cy="150" r="3" opacity=".6"/><circle cx="880" cy="820" r="4" opacity=".45"/>
  <circle cx="130" cy="760" r="3" opacity=".45"/><circle cx="700" cy="110" r="2.5" opacity=".5"/><circle cx="260" cy="900" r="2.5" opacity=".4"/>
</g>
<!-- planet glow + planet -->
<circle cx="512" cy="520" r="300" fill="url(#halo)"/>
<g transform="rotate(-28 512 512)">
  <ellipse cx="512" cy="512" rx="400" ry="132" fill="none" stroke="#39C6FF" stroke-opacity=".55" stroke-width="56" filter="url(#soft)"/>
  <ellipse cx="512" cy="512" rx="400" ry="132" fill="none" stroke="url(#ringFront)" stroke-width="40"/>
</g>
<circle cx="512" cy="520" r="236" fill="url(#planet)"/>
<!-- subtle terminator shading + rim light -->
<circle cx="512" cy="520" r="236" fill="none" stroke="#9BEBFF" stroke-opacity=".35" stroke-width="6"/>
<g transform="rotate(-28 512 512)">
  <ellipse cx="512" cy="512" rx="400" ry="132" fill="none" stroke="url(#ringFront)" stroke-width="40" stroke-linecap="round" clip-path="url(#front)"/>
</g>
<!-- pink node on the ring (top right) -->
<circle cx="806" cy="318" r="120" fill="url(#nodeGlow)"/>
<circle cx="806" cy="318" r="58" fill="url(#node)"/>
<circle cx="788" cy="298" r="16" fill="#fff" opacity=".55"/>
</svg>`;

(async () => {
  const b = await chromium.launch({ channel: 'chrome' });
  const p = await b.newPage({ viewport: { width: 1024, height: 1024 } });
  await p.setContent(`<html><body style="margin:0;background:#030C24">${svg}</body></html>`);
  await p.screenshot({ path: OUT, omitBackground: false });
  await b.close();
  console.log('wrote', OUT);
})();
