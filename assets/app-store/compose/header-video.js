// Renders the looping BleuSIM product-page header video (3840x1646, 30 fps, seamless loop).
// Usage: node header-video.js [still]   (serve the repo root on 127.0.0.1:8777 first)
const path = require('path');
const fs = require('fs');
const { execFileSync } = require('child_process');
const { chromium } = require('@playwright/test');

const ROOT = path.resolve(__dirname, '../../..');
const MEDIA = 'apps/web/out/_next/static/media';
const pick = (re) => '/' + MEDIA + '/' + fs.readdirSync(path.join(ROOT, MEDIA)).find((n) => re.test(n));
const html = fs.readFileSync(path.join(__dirname, 'header-video.html'), 'utf8')
  .replace('SORA_URL', pick(/^sora-latin-wght-normal.*\.woff2$/))
  .replace('INTER_URL', pick(/^inter-latin-wght-normal.*\.woff2$/));
fs.writeFileSync(path.join(__dirname, '.header-video.html'), html);

const FPS = 30, L = 20, X = 2; // loop seconds, crossfade seconds
const FR = path.join(__dirname, '.frames');
const OUT = path.resolve(__dirname, '../final/v2');

(async () => {
  const browser = await chromium.launch({ channel: 'chrome', args: ['--enable-gpu', '--ignore-gpu-blocklist', '--use-angle=metal'] });
  const pg = await browser.newPage({ viewport: { width: 3840, height: 1646 } });
  pg.on('console', (m) => m.type() === 'error' && console.log('page:', m.text()));
  await pg.goto('http://127.0.0.1:8777/assets/app-store/compose/.header-video.html');
  await pg.waitForFunction(() => window.ready === true, null, { timeout: 60000 });
  const shot = async (t, file) => { await pg.evaluate((t) => window.renderAt(t), t); await pg.screenshot({ path: file }); };
  if (process.argv[2] === 'still') {
    for (const t of [0, 5, 10, 15]) await shot(t, path.join(OUT, `.still-${t}.png`));
    await browser.close(); return;
  }
  fs.rmSync(FR, { recursive: true, force: true }); fs.mkdirSync(FR);
  const total = (L + X) * FPS;
  for (let i = 0; i < total; i++) {
    await shot(i / FPS, path.join(FR, `f${String(i).padStart(4, '0')}.png`));
    if (i % 60 === 0) console.log('frame', i, '/', total);
  }
  await browser.close();
  // Seamless loop: the first X seconds fade from frames [L, L+X) into frames [0, X).
  const out = path.join(OUT, 'header-video-3840x1646.mp4');
  execFileSync('ffmpeg', ['-loglevel', 'error', '-y',
    '-framerate', String(FPS), '-i', path.join(FR, 'f%04d.png'),
    '-filter_complex',
    `[0:v]split=3[a][b][c];` +
    `[a]trim=start_frame=${X * FPS}:end_frame=${L * FPS},setpts=PTS-STARTPTS[mid];` +
    `[b]trim=start_frame=0:end_frame=${X * FPS},setpts=PTS-STARTPTS[head];` +
    `[c]trim=start_frame=${L * FPS}:end_frame=${(L + X) * FPS},setpts=PTS-STARTPTS[tail];` +
    `[tail][head]xfade=transition=fade:duration=${X}:offset=0[x];` +
    `[x]trim=end_frame=${X * FPS}[xx];[xx][mid]concat=n=2:v=1:a=0,format=yuv420p[v]`,
    '-map', '[v]', '-r', String(FPS), '-c:v', 'libx264', '-profile:v', 'high', '-preset', 'slow', '-crf', '14',
    '-movflags', '+faststart', out]);
  console.log('wrote', out);
})();
