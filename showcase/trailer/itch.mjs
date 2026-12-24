// Pictures for the itch.io page, shot live at twice the size and scaled down: ../itch/cover.jpg (1260x1000, itch.io's 630x500 shape) and five 1920x1080 screenshots, each under 3 MB.
//   node itch.mjs            final pictures
//   node itch.mjs --try      small versions of several moments in one sheet, to pick from (list the frames to try in PICKS)
import { writeFileSync, mkdirSync, statSync, unlinkSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { openStudio, openGame, HERE } from './studio.mjs';
import { FPS } from './shots.mjs';
import { ACT, EXTRA } from './acts.mjs';

const COVER = {   // a full sleigh over lit roofs, the logo on two lines so it still reads at 315 x 250
  pre: () => { __S.fly(0, { w: 7, ahead: 3000, lit: 1, x: 1500, seed: 171 }); __S.calmSky(); __S.sim(2.5, () => { airT = 9; drops = []; s.alt = 392; s.vy = 0; }); __MOON = [.12, .52, 44]; blink = 2; },
  step: () => { airT = 9; drops = []; s.alt = 392; s.vy = 60; s.tilt = .12; blink = 2; },
  cam: () => { __FC = __aim({ at: [s.x + 36, s.alt + 60, 0], yaw: .3, pitch: -.03, dist: 330, fov: 34, roll: -.06 }); },
  over: (x, W, H) => {
    x.save(); x.globalCompositeOperation = 'copy'; x.filter = 'contrast(1.14) saturate(1.18)'; x.drawImage(x.canvas, 0, 0); x.restore();
    const z = W * .19 / K, { L, P } = makeLogo(z), rows = [L.slice(0, 5), L.slice(6)], g = x.createLinearGradient(0, 0, 0, H * .52); g.addColorStop(0, 'rgba(12,8,48,.6)'); g.addColorStop(1, 'rgba(12,8,48,0)'); x.fillStyle = g; x.fillRect(0, 0, W, H * .52);
    for (const pass of ['b', 'c']) rows.forEach((r, j) => { const full = r.reduce((a, l) => a + l.w * K, 0); let X = (W - full) / 2; r.forEach((l, i) => { const w = l.w * K, c = l[pass], u = (i - (r.length - 1) / 2) / r.length; x.save(); x.translate(X + w / 2, H * (j ? .325 : .14) + u * u * H * .07); x.rotate(u * .16); x.drawImage(c, -c.width / 2, -c.height / 2); x.restore(); X += w; }); });
  } };
const DROP = { ...ACT.B06, cam: () => { __FC = __aim({ fov: 36, at: [H6.cx - 10, 306, 0], yaw: .5, pitch: .1, dist: 700 }); } };   // further back than in the trailer: sleigh, falling gift and chimney in one picture
const storm = n => ({ ...ACT.B09, step: Function('u', 't', `(${ACT.B09.step})(u, t); if (Z9 === 1) { Z9 = 2; __seed(${n}); }`) });   // the seed decides where the lightning falls
// shot, frames to try, frame chosen
const PICKS = [['1-chain', ACT.B07, [215], 215], ['2-storm', storm(1), [165], 165], ['3-geese', ACT.B08, [89], 89], ['4-chimney', DROP, [64], 64], ['5-story', ACT.A02, [140], 140]];
const tryout = process.argv.includes('--try'), dir = path.join(HERE, tryout ? 'preview/itch' : '../itch'); mkdirSync(dir, { recursive: true });
const jobs = [{ name: 'cover', act: COVER, size: [1260, 1000], frames: [30], len: 60 }, ...PICKS.map(([name, id, all, one]) => ({ name, act: id, size: [1920, 1080], frames: tryout ? all : [one], len: 300 }))];

async function shoot(list) {
  for (const j of list) {
    const [w, h] = j.size; let n = 0;
    const st = await openStudio({ width: w, height: h, dpr: tryout ? 1 : 2, onFrame: b => {
      const f = path.join(dir, tryout ? `${j.name}_${String.fromCharCode(97 + n++)}.png` : `${j.name}.png`); writeFileSync(f, b); if (tryout) return;
      execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', f, '-vf', `scale=${w}:${h}:flags=lanczos`, '-pix_fmt', 'yuvj444p', '-q:v', '1', '-qmin', '1', f.replace('.png', '.jpg')]); unlinkSync(f);
      const s = statSync(f.replace('.png', '.jpg')).size; console.log(j.name, (s / 1048576).toFixed(2) + ' MB'); if (s > 3e6) throw new Error(j.name + ' is over 3 MB'); } });
    await openGame(st, EXTRA);
    await st.page.evaluate(async ([src, frames, len, hud, fps]) => {
      const A = eval(src); A.pre(); if (!A.cam) __FC = null; safe.t = 9;   // a little air above the score, as on a phone with a notch
      for (let i = 0; i <= Math.max(...frames); i++) {
        const u = i / len, r = A.rate ? A.rate(u) : 1, take = frames.includes(i); STEP = r / fps / 2 - 1e-9; if (A.step) A.step(u, i / fps); window.__SKIP = !take && i > 0;   // the very first frame is always drawn: lightning needs to know where the camera is
         window.__AIMCAM = A.cam ? () => A.cam(u, i / fps) : null; if (!take && A.cam) A.cam(u, i / fps); __tick(1000 / fps * r);
        if (take) { __shot(hud); if (A.over) A.over(__out.getContext('2d'), __out.width, __out.height); await fetch('/f', { method: 'POST', body: await new Promise(ok => __out.toBlob(ok, 'image/png')) }); }
      }
    }, [`({${Object.entries(j.act).filter(([, v]) => typeof v === 'function').map(([k, v]) => k + ':' + v).join(',')}})`, j.frames, j.len, !!j.act.hud, FPS]);
    await st.close();
  }
}
await Promise.all([0, 1, 2].map(i => shoot(jobs.filter((_, k) => k % 3 === i))));
if (tryout) execFileSync('ffmpeg', ['-v', 'error', '-y', '-pattern_type', 'glob', '-i', path.join(dir, '[1-5]*.png'), '-vf', 'scale=640:-1,tile=4x3:padding=4', '-frames:v', '1', path.join(dir, 'sheet.jpg')]);
