// Saves the opening frame of shot T00 as the YouTube thumbnail: thumbnail.png (1920x1080) and thumbnail.jpg (1280x720, under YouTube's 2 MB limit).
import { writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { openStudio, openGame, HERE } from './studio.mjs';
import { ACT, ART, EXTRA } from './acts.mjs';
const png = path.join(HERE, 'thumbnail.png'), st = await openStudio({ onFrame: b => writeFileSync(png, b) }), A = ACT.T00;
await openGame(st, EXTRA); await st.page.evaluate(ART);
await st.page.evaluate(async src => {
  const A = eval(src); A.pre(); STEP = .2 / 120 - 1e-9; A.step(0, 0); window.__AIMCAM = () => A.cam(0, 0); __tick(1000 / 60 * .2); __shot(false);
  const q = bits[0], [a, b] = __uv(q.x, q.alt, 0); __GIFT = [a * 1920, (1 - b) * 1080]; A.over(__out.getContext('2d'), 1920, 1080, 0);
  await fetch('/f', { method: 'POST', body: await new Promise(ok => __out.toBlob(ok, 'image/png')) });
}, `({${Object.entries(A).filter(([, v]) => typeof v === 'function').map(([k, v]) => k + ':' + v).join(',')}})`);
await st.close();
execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', png, '-vf', 'scale=1280:720:flags=lanczos', '-q:v', '2', path.join(HERE, 'thumbnail.jpg')]);
