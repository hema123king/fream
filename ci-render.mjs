import fs from 'fs';
import path from 'path';
import { renderVideo } from './render.mjs';

const [jobPath, outPath] = process.argv.slice(2);
const job = JSON.parse(fs.readFileSync(jobPath, 'utf8'));
if (!job.html) { console.error('job.html مطلوب'); process.exit(2); }
let audioPath = null;
if (job.audioBase64) {
  audioPath = path.join('/tmp', 'audio.m4a');
  fs.writeFileSync(audioPath, Buffer.from(job.audioBase64, 'base64'));
}
const out = await renderVideo({ html: job.html, audioPath, fps: job.fps || 30 });
fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(outPath, out.mp4);
console.log(JSON.stringify({ frames: out.frames, duration: out.duration, bytes: out.mp4.length }));
