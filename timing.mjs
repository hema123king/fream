import { spawnSync } from 'child_process';
import fs from 'fs';

/**
 * Real timing from the audio itself: find where the speech actually stops, then cut the scenes
 * on those pauses. Equal division by duration is what made the words land before/after their scene.
 */
export function speechSpans(audioPath, { noiseDb = -32, minSilence = 0.28, minSpeech = 0.15 } = {}) {
  const ff = process.env.FFMPEG || 'ffmpeg';
  const run = spawnSync(ff, ['-hide_banner', '-i', audioPath, '-af',
    `silencedetect=noise=${noiseDb}dB:d=${minSilence}`, '-f', 'null', '-'], { encoding: 'utf8' });
  const text = (run.stderr || '') + (run.stdout || '');
  const starts = [...text.matchAll(/silence_start:\s*([0-9.]+)/g)].map(m => Number(m[1]));
  const ends = [...text.matchAll(/silence_end:\s*([0-9.]+)/g)].map(m => Number(m[1]));
  const total = Number((text.match(/Duration:\s*(\d+):(\d+):([0-9.]+)/) || [])[3] || 0) ||
    (ends.length ? ends[ends.length - 1] : 0);
  const silences = [];
  for (let i = 0; i < starts.length; i++) {
    const s = starts[i];
    const e = ends[i] !== undefined ? ends[i] : s + minSilence;
    silences.push([s, e]);
  }
  // speech = the gaps between silences
  const spans = [];
  let cursor = 0;
  for (const [s, e] of silences) {
    if (s - cursor >= minSpeech) spans.push([cursor, s]);
    cursor = Math.max(cursor, e);
  }
  const end = total || (silences.length ? silences[silences.length - 1][1] : 0);
  if (end - cursor >= minSpeech) spans.push([cursor, end]);
  return { spans, total: end, silences };
}

/**
 * Gives each scene a real window: boundaries are placed on the nearest pause to where the scene's
 * share of the words falls, so a scene never starts or ends in the middle of a word.
 */
export function timeScenesFromAudio(scenes, audioPath, opts = {}) {
  const { spans, total } = speechSpans(audioPath, opts);
  const words = scenes.map(s => Math.max(1, String(s.text).trim().split(/\s+/).filter(Boolean).length));
  const sum = words.reduce((a, b) => a + b, 0);
  const speechTotal = spans.reduce((a, [s, e]) => a + (e - s), 0);
  const pauses = [];
  for (let i = 1; i < spans.length; i++) pauses.push([spans[i - 1][1], spans[i][0]]);
  // a boundary may only fall inside a real pause, or at the very end of the recording
  const boundaries = [];
  let acc = 0;
  let lastPause = -1;                       // each boundary takes its own pause, in order
  const minScene = Math.max(0.4, total / (scenes.length * 4));
  for (let i = 0; i < scenes.length - 1; i++) {
    acc += words[i];
    const target = (acc / sum) * total;
    let best = null, bestD = Infinity, bestIdx = -1;
    for (let p = lastPause + 1; p < pauses.length; p++) {
      const mid = (pauses[p][0] + pauses[p][1]) / 2;
      if (mid <= (boundaries.length ? boundaries[boundaries.length - 1] : 0) + minScene) continue;
      const d = Math.abs(mid - target);
      if (d < bestD) { bestD = d; best = mid; bestIdx = p; }
    }
    if (best === null) {
      // no pause left ahead of us: keep the estimate, still ahead of the previous boundary
      const prev = boundaries.length ? boundaries[boundaries.length - 1] : 0;
      best = Math.max(prev + minScene, Math.min(target, total - minScene * (scenes.length - i - 1)));
    } else {
      lastPause = bestIdx;
    }
    boundaries.push(best);
  }
  const cuts = [0, ...boundaries, total];
  const out = scenes.map((s, i) => ({ ...s, startMs: Math.round(cuts[i] * 1000), endMs: Math.round(cuts[i + 1] * 1000) }));
  return { scenes: out, spans, total, pauses };
}
