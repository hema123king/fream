import http from 'http';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { renderVideo } from './render.mjs';
import { composeSceneHtml } from './composer.mjs';

const PORT = Number(process.env.PORT || 8080);
const MAX_BODY = 40 * 1024 * 1024;

function json(res, code, obj) {
  const body = JSON.stringify(obj);
  res.writeHead(code, { 'content-type': 'application/json; charset=utf-8' });
  res.end(body);
}

const server = http.createServer(async (req, res) => {
  if (req.method === 'GET' && req.url === '/health') return json(res, 200, { ok: true });
  if (req.method === 'GET' && (req.url === '/' || req.url === '/editor')) {
    const page = fs.readFileSync(new URL('./editor.html', import.meta.url));
    res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
    return res.end(page);
  }
  if (req.method === 'POST' && req.url === '/compose') {
    const chunks = [];
    req.on('data', c => chunks.push(c));
    req.on('end', () => {
      try {
        const b = JSON.parse(Buffer.concat(chunks).toString('utf8'));
        const html = composeSceneHtml({
          scenes: b.scenes, title: b.title || 'فريم',
          fps: b.fps || 30, width: b.width || 1080, height: b.height || 1920,
          template: b.template || 'whiteboard',
        });
        json(res, 200, { html });
      } catch (e) { json(res, 400, { error: e.message || String(e) }); }
    });
    return;
  }
  if (req.method === 'POST' && req.url === '/render') {
    let size = 0;
    const chunks = [];
    req.on('data', c => {
      size += c.length;
      if (size > MAX_BODY) { req.destroy(); }
      chunks.push(c);
    });
    req.on('end', async () => {
      let tmp = null;
      try {
        const body = JSON.parse(Buffer.concat(chunks).toString('utf8'));
        let audioPath = null;
        if (body.audioBase64) {
          tmp = path.join(os.tmpdir(), 'fream-audio-' + Date.now() + '.m4a');
          fs.writeFileSync(tmp, Buffer.from(body.audioBase64, 'base64'));
          audioPath = tmp;
        }
        const started = Date.now();
        const out = await renderVideo({
          html: body.html,
          audioPath,
          fps: body.fps || 30,
          width: body.width || 1080,
          height: body.height || 1920,
        });
        console.log('rendered', out.frames, 'frames in', Date.now() - started, 'ms');
        res.writeHead(200, {
          'content-type': 'video/mp4',
          'content-length': out.mp4.length,
          'x-frame-count': String(out.frames),
          'x-duration': String(out.duration),
        });
        res.end(out.mp4);
      } catch (e) {
        json(res, 500, { error: e.message || String(e) });
      } finally {
        if (tmp) fs.rmSync(tmp, { force: true });
      }
    });
    return;
  }
  json(res, 404, { error: 'مش موجود' });
});

server.listen(PORT, () => console.log('fream render service on :' + PORT));
