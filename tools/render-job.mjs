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
const fontR = 'file://' + path.join(repo, 'app', 'Tajawal-Regular.ttf');
const fontB = 'file://' + path.join(repo, 'app', 'Tajawal-Bold.ttf');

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
@font-face{font-family:Tajawal;src:url("${fontR}")}
@font-face{font-family:Tajawal;src:url("${fontB}");font-weight:700 900}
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
await page.evaluate(() => document.fonts.ready);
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
