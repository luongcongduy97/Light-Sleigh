// The film studio: serves the game with a few hooks added in memory (index.html on disk is never touched),
// runs it on a virtual clock, and pulls finished frames out of the page.
import http from 'node:http';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { execSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../..');
export const W = 1920, H = 1080;

// Each patch must match exactly once, so a change in the game shows up as an error here and not as a silent bad shot.
const PATCHES = [
  ['const AHEAD = 1100;', 'let AHEAD = 1100;'],
  ['const STEP = 1 / 120;', 'let STEP = 1 / 120;'],                                 // slow motion keeps two smooth physics steps per frame
  ['drawFloats(); hud(); D3.render(ox, oy); return;', 'if(window.__SKIP) return; if(__FC) floats = []; if(window.__AIMCAM) __AIMCAM(); drawFloats(); hud(); D3.render(ox, oy); return;'],
  ['if(slow > 70 && res > .55)', 'if(false)'],                                  // never lower the picture quality while filming
  ['x0: camX, x1: camX + viewW, lamps', 'x0: camX - (__FC ? 700 : 0), x1: camX + viewW + (__FC ? 1900 : 0), lamps'],
  ['VP = camera(view.cx, view.cy, viewW / 2 * zm, viewH / 2 * zm, EYE_D, 380, 14000, view.ex, view.ey)',
   'VP = __VP = __FC ? __look(__FC, viewW / viewH) : camera(view.cx, view.cy, viewW / 2 * zm, viewH / 2 * zm, EYE_D, 380, 14000, view.ex, view.ey)'],
  ['gl.uniform3f(u.uEye, view.ex, view.ey, EYE_D); gl.uniform4f(u.uAx, .12', 'gl.uniform3f(u.uEye, ...(__FC ? __FC.eye : [view.ex, view.ey, EYE_D])); gl.uniform4f(u.uAx, .12'],
  ['gl.uniform4f(k.u.uMo, viewW * .85, viewH * .3, 46, moonK())', 'gl.uniform4f(k.u.uMo, viewW * __MOON[0], viewH * __MOON[1], __MOON[2], moonK())'],
  ['mp = far ? [.3, .9] : [.85, .7]', 'mp = far ? [.3, .9] : [__MOON[0], 1 - __MOON[1]]'],
  ['R.set([(r.x - view.cx) / viewW + .5, (r.y - view.cy) / viewH + .5,', 'R.set([...(__FC ? __uv(r.x, r.y, 0) : [(r.x - view.cx) / viewW + .5, (r.y - view.cy) / viewH + .5]),'],
];
const FONT_CSS = `<style>@font-face{font-family:Fredoka;font-weight:600;src:url(/fonts/fredoka-latin-600-normal.woff2)}@font-face{font-family:Fredoka;font-weight:700 900;src:url(/fonts/fredoka-latin-700-normal.woff2)}.top,#menu{display:none!important}</style>`;

export function patchedGame() {
  let html = readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  for (const [a, b] of PATCHES) { if (html.split(a).length !== 2) throw new Error('Patch no longer fits the game: ' + a.slice(0, 70)); html = html.replace(a, () => b); }
  return html.replace('<style>', FONT_CSS + '<style>').replace(/ui-rounded,"SF Pro Rounded"/g, 'Fredoka,ui-rounded,"SF Pro Rounded"');
}

// Runs before the game: virtual clock, seeded chance, free camera.
const PRELUDE = () => {
  let now = 1000, q = [], s = 1; const wall = performance.now.bind(performance);
  window.__wall = wall; performance.now = () => now; Date.now = () => 1.75e12 + now;
  window.requestAnimationFrame = f => { q.push(f); return q.length; };
  window.__seed = n => { s = n | 0; };
  Math.random = () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  window.__tick = ms => { now += ms; const r = q; q = []; for (const f of r) f(now); };
  window.__FC = null; window.__VP = null; window.__MOON = [.85, .3, 46];
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], nrm = a => { const l = Math.hypot(...a) || 1; return a.map(v => v / l); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  // Free camera {at, yaw, pitch, dist, fov, roll}: yaw 0 looks straight at the play plane like the game does, yaw > 0 films from ahead of the sleigh, yaw < 0 from behind it.
  window.__aim = c => { const cp = Math.cos(c.pitch || 0); c.eye = [c.at[0] + Math.sin(c.yaw) * cp * c.dist, c.at[1] + Math.sin(c.pitch || 0) * c.dist, c.at[2] + Math.cos(c.yaw) * cp * c.dist]; c.eye[1] = Math.max(c.eye[1], 24); return c; };
  window.__look = (c, asp) => {
    const z = nrm(sub(c.eye, c.at)), up = [Math.sin(c.roll || 0), Math.cos(c.roll || 0), 0], x = nrm(cross(up, z)), y = cross(z, x), f = 1 / Math.tan((c.fov || 32) * Math.PI / 360), n = Math.max(20, c.dist * .12), r = 14000, e = c.eye;
    const V = [x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dot(x, e), -dot(y, e), -dot(z, e), 1], P = [f / asp, 0, 0, 0, 0, f, 0, 0, 0, 0, (r + n) / (n - r), -1, 0, 0, 2 * r * n / (n - r), 0], o = new Float32Array(16);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { let v = 0; for (let k = 0; k < 4; k++) v += P[k * 4 + j] * V[i * 4 + k]; o[i * 4 + j] = v; } return o; };
  window.__uv = (x, y, z) => { const m = window.__VP, w = m[3] * x + m[7] * y + m[11] * z + m[15]; return [(m[0] * x + m[4] * y + m[8] * z + m[12]) / w * .5 + .5, (m[1] * x + m[5] * y + m[9] * z + m[13]) / w * .5 + .5]; };
};

export async function openStudio({ width = W, height = H, dpr = 1, onFrame } = {}) {
  const html = patchedGame();
  const srv = http.createServer((q, r) => {
    const u = q.url.split('?')[0];
    if (q.method === 'POST') { const b = []; q.on('data', d => b.push(d)); q.on('end', async () => { await onFrame(Buffer.concat(b), q.url); r.end('ok'); }); return; }
    if (u === '/') { r.setHeader('content-type', 'text/html; charset=utf-8'); return r.end(html); }
    if (u === '/blank') { r.setHeader('content-type', 'text/html; charset=utf-8'); return r.end('<!doctype html>' + FONT_CSS + '<body style="margin:0;background:#0000">'); }
    if (/^\/fonts\/[\w-]+\.woff2$/.test(u)) { r.setHeader('content-type', 'font/woff2'); return r.end(readFileSync(path.join(HERE, u))); }
    r.statusCode = 404; r.end();
  });
  await new Promise(ok => srv.listen(0, '127.0.0.1', ok));
  const base = `http://127.0.0.1:${srv.address().port}`;
  const { chromium } = createRequire(execSync('npm root -g').toString().trim() + '/x.js')('playwright');
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: dpr });
  page.on('pageerror', e => console.error('  page error:', e.message)); page.on('console', m => { if (m.type() === 'error' && !/404/.test(m.text())) console.error('  console:', m.text().slice(0, 300)); });
  const close = async () => { await browser.close(); srv.close(); };
  return { page, base, close };
}

export async function openGame(studio, extra) {
  const { page, base } = studio;
  await page.addInitScript(() => { try { localStorage.setItem('lightsleigh_sound', '0'); localStorage.setItem('lightsleigh_night', '2'); } catch (e) {} });
  await page.addInitScript(PRELUDE); await page.goto(base + '/');
  await page.evaluate(async () => { await document.fonts.load('700 40px Fredoka'); await document.fonts.load('600 40px Fredoka'); });
  for (let i = 0; i < 600; i++) { if (await page.evaluate(() => D3.on && D3.ready && D3.load.all)) break; await new Promise(r => setTimeout(r, 200)); }
  if (!await page.evaluate(() => D3.on && D3.ready)) throw new Error('3D did not start');
  await page.evaluate(() => {
    snd.on = false; window.__out = document.createElement('canvas'); __out.width = cv.width; __out.height = cv.height;
    window.__shot = (hud = true) => { const x = __out.getContext('2d'); x.drawImage(document.getElementById('c3'), 0, 0, __out.width, __out.height); if (hud) x.drawImage(cv, 0, 0); return __out; };
    window.__jpg = (q = .96) => new Promise(ok => __out.toBlob(ok, 'image/jpeg', q));   // call __shot() in the same breath as __tick(): the 3D canvas is wiped as soon as the page gets a pause
  });
  if (extra) await page.evaluate(extra);
}
