// Draws the captions as transparent 60 fps strips (titles/ID.mov). Words pop in one after another; *words in stars* are gold. --only A03,B07 redoes single ones.
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { openStudio, HERE, W } from './studio.mjs';
import { timeline, FPS, BEAT } from './shots.mjs';

export const STRIP = 260;
export const spans = () => timeline().segs.filter(s => s.cap).map(s => { const at = s.capAt ?? .15; return { ...s, from: s.start / FPS + at, dur: (s.capBeats || s.beats) * BEAT - at - .12 }; });   // when each caption is on screen, in seconds
if (process.argv[1] === path.join(HERE, 'titles.mjs')) {
  const i = process.argv.indexOf('--only'), only = i > 0 && process.argv[i + 1].split(','), dir = path.join(HERE, 'titles'); mkdirSync(dir, { recursive: true });
  const queue = spans().filter(s => !only || only.includes(s.id));
  await Promise.all([0, 1, 2].map(async () => {
    let sink; const st = await openStudio({ onFrame: b => sink(b) }); await st.page.goto(st.base + '/blank');
    for (let c; (c = queue.shift());) {
      const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${W}x${STRIP}`, '-framerate', FPS, '-i', '-', '-c:v', 'qtrle', path.join(dir, c.id + '.mov')], { stdio: ['pipe', 'inherit', 'inherit'] });
      const done = new Promise((ok, no) => ff.on('close', k => k ? no(new Error('ffmpeg ' + k)) : ok())); sink = b => ff.stdin.write(b) ? 0 : new Promise(ok => ff.stdin.once('drain', ok));
      await st.page.evaluate(async ({ cap, dur, cx, last, W, H, FPS }) => {
        await document.fonts.load('700 90px Fredoka'); const cv = Object.assign(document.createElement('canvas'), { width: W, height: H }), x = cv.getContext('2d', { willReadFrequently: true });
        let gold = false; const words = cap.split(' ').map(w => { if (w[0] === '*') { gold = true; w = w.slice(1); } const o = { gold }; if (w.endsWith('*')) { gold = false; w = w.slice(0, -1); } o.w = w; return o; });
        const z = 92, gap = z * .27; x.font = `700 ${z}px Fredoka`; for (const w of words) w.l = x.measureText(w.w).width; const full = words.reduce((a, w) => a + w.l + gap, -gap); let X = (cx || W / 2) - full / 2; for (const w of words) { w.x = X + w.l / 2; X += w.l + gap; }
        const spring = u => u <= 0 ? 0 : 1 - Math.exp(-7 * u) * Math.cos(11 * u), n = Math.round(dur * FPS), clamp = v => Math.max(0, Math.min(1, v));
        for (let i = 0; i < n; i++) {
          const t = i / FPS, out = last ? 1 : clamp((dur - t) / .22); x.clearRect(0, 0, W, H); x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.font = `700 ${z}px Fredoka`;
          for (const layer of [0, 1]) words.forEach((w, k) => {
            const u = t - k * .085, a = clamp(u * 9) * out, s = spring(u); if (a <= 0) return; x.save(); x.globalAlpha = a; x.translate(w.x, H / 2 + (1 - s) * 46 - (1 - out) * 14); x.scale(.72 + .28 * s, .72 + .28 * s);
            if (!layer) { x.shadowColor = 'rgba(4,4,28,.75)'; x.shadowBlur = 30; x.shadowOffsetY = 9; x.strokeStyle = '#100d38'; x.lineWidth = z * .24; x.strokeText(w.w, 0, 0); }
            else { const g = x.createLinearGradient(0, -z * .4, 0, z * .42); if (w.gold) { g.addColorStop(0, '#fff3a6'); g.addColorStop(.5, '#ffd24d'); g.addColorStop(1, '#ff9a3c'); } else { g.addColorStop(0, '#fff'); g.addColorStop(1, '#dfe4ff'); } x.fillStyle = g; x.fillText(w.w, 0, 0); }
            x.restore(); });
          const lw = words[words.length - 1], q = (t - .085 * words.length - .25) / .7;   // one star glints off the last word
          if (q > 0 && q < 1) { const r = 46 * Math.sin(q * Math.PI); x.save(); x.translate(lw.x + lw.l / 2 - 6, H / 2 - z * .36); x.rotate(q * 1.2); x.fillStyle = '#fff'; x.shadowColor = '#ffd95e'; x.shadowBlur = 24; x.beginPath(); for (let j = 0; j < 8; j++) { const a = j * Math.PI / 4, R = j % 2 ? r * .13 : r; x[j ? 'lineTo' : 'moveTo'](Math.cos(a) * R, Math.sin(a) * R); } x.closePath(); x.fill(); x.restore(); }
          await fetch('/f', { method: 'POST', body: x.getImageData(0, 0, W, H).data });
        }
      }, { cap: c.cap, dur: c.dur, cx: c.cx, last: c.id === timeline().segs.at(-1).id, W, H: STRIP, FPS });
      ff.stdin.end(); await done; console.log(c.id, c.cap);
    }
    await st.close();
  }));
}
