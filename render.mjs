import puppeteer from 'puppeteer-core';
import { spawn } from 'child_process';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { fileURLToPath } from 'url';

const ENGINE_PATH = process.env.FREAM_ENGINE ||
  '/workspace/framek/app/src/main/assets/engine/fream.js';
const ENGINE = fs.existsSync(ENGINE_PATH) ? fs.readFileSync(ENGINE_PATH, 'utf8') : '';

/** The app injects its engine into the scene HTML; the service does exactly the same. */
function withEngine(html) {
  if (!ENGINE || html.includes('window.fream =')) return html;
  if (html.includes('</head>')) return html.replace('</head>', '<script>' + ENGINE + '</script></head>');
  return '<script>' + ENGINE + '</script>' + html;
}

/**
 * Renders a self-contained scene HTML into an MP4.
 * Chrome draws every frame at the exact timestamp, ffmpeg encodes them, then the audio is muxed in.
 */
export async function renderVideo({ html, audioPath = null, fps = 30, width = null, height = null, onProgress = () => {} }) {
  // المقاس من الكومبوزيشن نفسه (١٦:٩ أو ٩:١٦) بدل ما نفترضه
  if (!width || !height) {
    const m = String(html).match(/data-width="(\d+)"[^>]*data-height="(\d+)"/) || [];
    width = Number(m[1]) || 1080;
    height = Number(m[2]) || 1920;
  }
  if (!html || typeof html !== 'string') throw new Error('html مطلوب');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'fream-'));
  const page = path.join(dir, 'scene.html');
  fs.writeFileSync(page, withEngine(html), 'utf8');

  // one render = one process: single-process chrome keeps the memory of a render low enough
  // for a free instance, at the cost of speed
  const lean = process.env.CHROME_LEAN !== '0';
  const browser = await puppeteer.launch({
    executablePath: process.env.CHROME_PATH || '/usr/bin/google-chrome',
    headless: 'new',
    args: ['--no-sandbox', '--disable-dev-shm-usage', '--disable-gpu', '--font-render-hinting=none',
      '--force-color-profile=srgb', '--hide-scrollbars', '--mute-audio',
      ...(lean ? ['--no-zygote', '--renderer-process-limit=1', '--process-per-site',
        '--disable-extensions', '--disable-background-networking', '--disable-sync',
        '--js-flags=--max-old-space-size=128', '--disable-features=Translate,BackForwardCache'] : [])],
  });
  try {
    const tab = await browser.newPage();
    await tab.setViewport({ width, height, deviceScaleFactor: 1 });
    await tab.goto('file://' + page, { waitUntil: 'load' });
    await tab.evaluate(() => window.fream && window.fream.collect());
    await tab.evaluate(() => document.fonts && document.fonts.ready);
    // no silent fallback: every declared face must be loaded before a single frame is drawn
    const fonts = await tab.evaluate(() => ({
      faces: [...document.fonts].map(f => ({ family: f.family, weight: f.weight, status: f.status })),
    }));
    const broken = fonts.faces.filter(f => f.status === 'error');
    if (broken.length) {
      throw new Error('خطوط مش محمّلة: ' + broken.map(f => f.family + ' ' + f.weight).join(', '));
    }
    if (fonts.faces.length === 0) {
      throw new Error('الصفحة مفيهاش أي خط مسجّل — الرندر كان هيطلع بخط افتراضي');
    }
    const duration = await tab.evaluate(() => (window.fream ? window.fream.duration() : 0));
    if (!duration || duration <= 0) throw new Error('الـHTML مفيهوش مدة — المشاهد فاضية');
    const frames = Math.max(1, Math.round(duration * fps));

    const outFile = path.join(dir, 'video.mp4');
    // frames travel as JPEG: the same picture, twice as fast to capture and to decode
    const args = ['-y', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', String(fps), '-i', '-'];
    if (audioPath) args.push('-i', audioPath);
    args.push('-c:v', 'libx264', '-preset', 'veryfast', '-crf', '20', '-pix_fmt', 'yuv420p',
      '-r', String(fps), '-movflags', '+faststart');
    if (audioPath) args.push('-c:a', 'aac', '-b:a', '128k', '-shortest');
    args.push(outFile);
    const ff = spawn(process.env.FFMPEG || 'ffmpeg', args, { stdio: ['pipe', 'ignore', 'pipe'] });
    let ffErr = '';
    ff.stderr.on('data', d => { ffErr += d.toString(); });
    const done = new Promise((res, rej) => {
      ff.on('close', code => code === 0 ? res() : rej(new Error('ffmpeg فشل: ' + ffErr.slice(-400))));
    });

    for (let i = 0; i < frames; i++) {
      const t = i / fps;
      await tab.evaluate((tt) => window.fream.seek(tt), t);
      const buf = await tab.screenshot({ type: 'jpeg', quality: 95, optimizeForSpeed: true });
      if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
      if (i % 30 === 0) onProgress(i / frames);
    }
    ff.stdin.end();
    await done;
    const mp4 = fs.readFileSync(outFile);
    fs.rmSync(dir, { recursive: true, force: true });
    return { mp4, frames, duration, fps, width, height };
  } finally {
    await browser.close().catch(() => {});
  }
}
