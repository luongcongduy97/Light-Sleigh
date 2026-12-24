// Films the shots. --preview: a few small frames of every shot in one contact sheet. No flag: full 1080p60 clips. --only A01,B06 redoes single shots. --jobs N browsers side by side.
import { spawn, execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync, rmSync } from 'node:fs';
import path from 'node:path';
import { openStudio, openGame, HERE, W, H } from './studio.mjs';
import { timeline, FPS } from './shots.mjs';
import { ACT, ART, EXTRA } from './acts.mjs';

const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i < 0 ? d : process.argv[i + 1]?.startsWith('--') ? true : process.argv[i + 1] ?? true; };
const preview = !!arg('preview'), only = arg('only', '') && String(arg('only')).split(','), jobs = +arg('jobs', 4), PICKS = +arg('frames', 4);
const queue = timeline().segs.filter(s => !only || only.includes(s.id)); if (!preview) queue.sort((a, b) => b.frames - a.frames);   // long shots first, so the browsers finish together
const dir = path.join(HERE, preview ? only ? 'preview/redo' : 'preview' : 'clips'); mkdirSync(dir, { recursive: true }); const t0 = Date.now();

async function worker() {
  let sink = null; const st = await openStudio({ width: preview ? 960 : W, height: preview ? 540 : H, onFrame: b => sink(b) });
  await openGame(st, EXTRA); await st.page.evaluate(ART); const { page } = st;
  for (let seg; (seg = queue.shift());) {
    const a = ACT[seg.id], src = `({${Object.entries(a).filter(([, v]) => typeof v === 'function').map(([k, v]) => k + ':' + v).join(',')}})`; let ff, done, n = 0;
    if (preview) sink = async b => writeFileSync(path.join(dir, `${seg.id}_${n++}.jpg`), b);
    else {
      ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '13', '-pix_fmt', 'yuv420p', path.join(dir, seg.id + '.mp4')], { stdio: ['pipe', 'inherit', 'inherit'] });
      done = new Promise((ok, no) => ff.on('close', c => c ? no(new Error('ffmpeg ' + c)) : ok())); sink = b => { n++; return ff.stdin.write(b) ? 0 : new Promise(ok => ff.stdin.once('drain', ok)); };
    }
    const picks = preview ? Array.from({ length: PICKS }, (_, i) => Math.round((i + .35) / PICKS * seg.len)) : null;
    const end = await page.evaluate(async ([src, frames, picks, hud, fps]) => {
      const A = eval(src); A.pre(); if (!A.cam) __FC = null; const total = frames;
      for (let i = 0; i < total; i++) {
        const u = i / (total - 1), k = A.rate ? A.rate(u) : 1, take = !picks || picks.includes(i); if (picks && i > Math.max(...picks)) break;
        STEP = k / fps / 2 - 1e-9; if (A.step) A.step(u, i / fps); window.__SKIP = !take; window.__AIMCAM = A.cam ? () => A.cam(u, i / fps) : null; if (!take && A.cam) A.cam(u, i / fps); __tick(1000 / fps * k);
        if (take) { __shot(hud); if (A.over) { const q = bits[0]; if (q) { const [a, b] = __uv(q.x, q.alt, 0); __GIFT = [a * 1920, (1 - b) * 1080]; } A.over(__out.getContext('2d'), __out.width, __out.height, i / fps); } await fetch('/f', { method: 'POST', body: await __jpg() }); }
      }
      window.__SKIP = false; window.__AIMCAM = null; __FC = null; return { mode, combo, w: weight(), why: end && end.why };
    }, [src, seg.frames, picks, !!a.hud, FPS]);
    if (ff) { ff.stdin.end(); await done; }
    console.log(`${seg.id}  ${n} frames  ${JSON.stringify(end)}  ${((Date.now() - t0) / 1000).toFixed(0)}s`);
  }
  await st.close();
}
if (preview) rmSync(dir, { recursive: true, force: true }), mkdirSync(dir, { recursive: true });
await Promise.all(Array.from({ length: Math.min(jobs, queue.length) }, worker));
if (preview) { const sheet = path.join(HERE, 'preview.jpg'), n = only ? only.length : timeline().segs.length, cols = only ? PICKS : PICKS * 2; execFileSync('ffmpeg', ['-v', 'error', '-y', '-pattern_type', 'glob', '-i', path.join(dir, '*.jpg'), '-vf', `scale=${only ? 640 : 480}:-1,tile=${cols}x${Math.ceil(n * PICKS / cols)}:padding=4`, '-frames:v', '1', '-q:v', '3', sheet]); console.log('sheet: ' + sheet); }
