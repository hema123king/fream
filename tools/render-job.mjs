import fs from 'fs';
import path from 'path';
import { execFileSync } from 'child_process';
import puppeteer from 'puppeteer';

const id = process.argv[2];
const b64 = process.argv[3];
const W = parseInt(process.argv[4] || '1080', 10);
const H = parseInt(process.argv[5] || '1920', 10);
if (!id || !b64) { console.error('usage: render-job.mjs <id> <code-base64> [w] [h]'); process.exit(2); }

const repo = process.cwd();
const code = Buffer.from(b64, 'base64').toString('utf8');
const engine = fs.readFileSync(path.join(repo, 'app', 'fream.js'), 'utf8');
const fontR = 'data:font/ttf;base64,' + fs.readFileSync(path.join(repo, 'app', 'Tajawal-Regular.ttf')).toString('base64');
const fontB = 'data:font/ttf;base64,' + fs.readFileSync(path.join(repo, 'app', 'Tajawal-Bold.ttf')).toString('base64');

function guessDur(src) {
  let max = 0;
  (src.match(/<(section|div)[^>]*data-start[^>]*>/g) || []).forEach((tag) => {
    const a = /data-start=["']([\d.]+)["']/.exec(tag);
    const b = /data-duration=["']([\d.]+)["']/.exec(tag);
    if (a && b) max = Math.max(max, parseFloat(a[1]) + parseFloat(b[1]));
  });
  const d = /data-duration=["']([\d.]+)["']/.exec(src);
  if (!max && d) max = parseFloat(d[1]);
  return max || 8;
}
let body = code;
if (!/id=["']root["']/.test(body)) body = `<div id="root" data-duration="${guessDur(body)}">${body}</div>`;

const html = `<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8">
<style>
@font-face{font-family:Tajawal;src:url("${fontR}") format('truetype');font-weight:400;font-display:block}
@font-face{font-family:Tajawal;src:url("${fontB}") format('truetype');font-weight:700 900;font-display:block}
html,body{margin:0;background:#F4F7FB;overflow:hidden;font-family:Tajawal,sans-serif}
html{--W:${W}px;--H:${H}px;--S:${Math.min(W, H)}px}
#root{width:${W}px;height:${H}px;position:relative;overflow:hidden;background:#F4F7FB}
</style></head><body>${body}
<script>${engine}<\/script>
<script>window.FREAM=window.fream;fream.collect();<\/script>
</body></html>`;
fs.writeFileSync('/tmp/job.html', html);

const browser = await puppeteer.launch({ args: ['--no-sandbox', '--disable-dev-shm-usage', '--force-color-profile=srgb', '--hide-scrollbars'] });
const page = await browser.newPage();
await page.setViewport({ width: W, height: H, deviceScaleFactor: 1 });
await page.goto('file:///tmp/job.html', { waitUntil: 'load' });
await page.evaluate(async () => {
  try {
    await document.fonts.load('400 40px Tajawal', 'نص');
    await document.fonts.load('900 40px Tajawal', 'نص');
  } catch (e) {}
  await document.fonts.ready;
});
const fontOk = await page.evaluate(() => document.fonts.check('900 40px Tajawal'));
console.log('font ready:', fontOk);
await page.evaluate(() => window.fream.collect());
const dur = await page.evaluate(() => window.fream.duration() || 8);
const fps = 30;
const frames = Math.max(1, Math.round(dur * fps));
const dir = '/tmp/frames';
fs.rmSync(dir, { recursive: true, force: true });
fs.mkdirSync(dir, { recursive: true });
for (let i = 0; i < frames; i++) {
  await page.evaluate((t) => window.fream.seek(t), i / fps);
  await page.screenshot({ path: path.join(dir, 'f' + String(i).padStart(5, '0') + '.jpg'), type: 'jpeg', quality: 92 });
}
await browser.close();

fs.mkdirSync(path.join(repo, 'renders'), { recursive: true });
const out = path.join(repo, 'renders', id + '.mp4');
execFileSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-framerate', String(fps),
  '-i', path.join(dir, 'f%05d.jpg'), '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '20',
  '-movflags', '+faststart', out], { stdio: 'inherit' });
console.log('rendered', out, dur + 's', frames + ' frames', W + 'x' + H, fs.statSync(out).size + ' bytes');

/* ---- حركة مستمرة: قياس من البيكسلات على الملف النهائي ---- */
function analyzeMotion(file, fpsA = 2, size = 48, maxDiff = 16, minStill = 1.2) {
  const raw = execFileSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-i', file,
    '-vf', `fps=${fpsA},scale=${size}:${size}`, '-f', 'rawvideo', '-pix_fmt', 'gray', '-'],
    { maxBuffer: 512 * 1024 * 1024 });
  const px = size * size, n = Math.floor(raw.length / px);
  const fr = [];
  for (let i = 0; i < n; i++) fr.push(raw.subarray(i * px, (i + 1) * px));
  const diffs = [];
  for (let i = 1; i < fr.length; i++) {
    let max = 0, sum = 0;
    for (let k = 0; k < px; k++) { const d = Math.abs(fr[i][k] - fr[i - 1][k]); if (d > max) max = d; sum += d; }
    diffs.push({ t: i / fpsA, max, mean: sum / px });
  }
  const stretches = [];
  let cur = null;
  for (const d of diffs) {
    if (d.max <= maxDiff) {
      const from = d.t - 1 / fpsA;
      if (!cur) cur = { from, to: d.t }; else cur.to = d.t;
    } else if (cur) { stretches.push(cur); cur = null; }
  }
  if (cur) stretches.push(cur);
  const r2 = (x) => +x.toFixed(2);
  return {
    dur: n / fpsA, step: 1 / fpsA, maxDiff,
    stillShare: +(diffs.filter(d => d.max <= maxDiff).length / Math.max(1, diffs.length)).toFixed(3),
    maxStill: r2(stretches.reduce((a, s) => Math.max(a, s.to - s.from), 0)),
    stretches: stretches.map(s => ({ from: r2(s.from), to: r2(s.to), len: r2(s.to - s.from) })),
    longStretches: stretches.filter(s => s.to - s.from >= minStill).map(s => ({ from: r2(s.from), to: r2(s.to), len: r2(s.to - s.from) }))
  };
}
/* ---- فاضي: نسبة البكسلات المختلفة عن لون الخلفية الغالب ---- */
function analyzeFill(file, fpsA = 2, size = 32, tol = 44, maxEmpty = 0.58) {
  const raw = execFileSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-i', file,
    '-vf', `fps=${fpsA},scale=${size}:${size}`, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'],
    { maxBuffer: 512 * 1024 * 1024 });
  const px = size * size * 3, n = Math.floor(raw.length / px);
  const frames = [];
  for (let i = 0; i < n; i++) {
    const f = raw.subarray(i * px, (i + 1) * px);
    const bins = new Map();
    for (let k = 0; k < px; k += 3) {
      const key = ((f[k] >> 4) << 8) | ((f[k + 1] >> 4) << 4) | (f[k + 2] >> 4);
      bins.set(key, (bins.get(key) || 0) + 1);
    }
    let bestKey = 0, bestCount = -1;
    for (const [k, c] of bins) if (c > bestCount) { bestCount = c; bestKey = k; }
    const br = ((bestKey >> 8) & 15) * 17, bg = ((bestKey >> 4) & 15) * 17, bb = (bestKey & 15) * 17;
    let near = 0;
    for (let k = 0; k < px; k += 3) {
      if (Math.abs(f[k] - br) + Math.abs(f[k + 1] - bg) + Math.abs(f[k + 2] - bb) <= tol) near++;
    }
    frames.push({ t: +(i / fpsA).toFixed(2), share: +(near / (px / 3)).toFixed(3) });
  }
  const stretches = [];
  let cur = null;
  for (const fr of frames) {
    if (fr.share >= maxEmpty) {
      if (!cur) cur = { from: fr.t, to: fr.t, share: fr.share };
      else { cur.to = fr.t; cur.share = Math.max(cur.share, fr.share); }
    } else if (cur) { stretches.push(cur); cur = null; }
  }
  if (cur) stretches.push(cur);
  return {
    maxShare: frames.reduce((a, f) => Math.max(a, f.share), 0),
    emptyStretches: stretches.filter(s => s.to - s.from >= 0.5)
      .map(s => ({ from: +s.from.toFixed(2), to: +s.to.toFixed(2), share: s.share })),
    frames: frames.filter(f => f.share >= maxEmpty).length
  };
}

try {
  const motion = analyzeMotion(out);
  motion.fill = analyzeFill(out);
  fs.writeFileSync(path.join(repo, 'renders', id + '.json'), JSON.stringify(motion));
  console.log('motion', JSON.stringify(motion));
} catch (e) {
  console.log('motion analysis failed:', String(e && e.message).slice(0, 200));
}
