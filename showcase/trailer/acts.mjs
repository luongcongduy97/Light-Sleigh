// What happens in each shot. Everything runs inside the game page and only uses the game's own functions and state.
// act: { pre: set the scene, step(u, t): once before every frame (u 0..1, t seconds), cam(u, t): free camera or nothing, hud: show the game's text, rate(u): slow motion }
// Free camera: yaw 0 = the game's own side view, > 0 = from ahead of the sleigh, < 0 = chasing it. Play plane is z = 0, sleigh is about 110 wide.
export const EXTRA = () => {
  const S = window.__S = {};
  S.sm = u => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); };
  S.mix = (a, b, u) => { const o = {}; for (const k in a) o[k] = Array.isArray(a[k]) ? a[k].map((v, i) => v + (b[k][i] - v) * u) : a[k] + ((b[k] == null ? a[k] : b[k]) - a[k]) * u; return o; };
  S.keys = (K, u) => { let i = 0; while (i < K.length - 2 && u > K[i + 1][0]) i++; const [a, A] = K[i], [b, B] = K[i + 1]; return S.mix(A, B, S.sm((u - a) / (b - a))); };
  S.bags = (n, kind = 'small') => Array.from({ length: n }, (_, i) => ({ kind, c: (i * 7 + 1) % 4, pop: 1 }));
  S.reset = () => { __FC = null; __MOON = [.85, .3, 46]; AHEAD = 1100; STEP = 1 / 120 - 1e-9; fade = 0; fadeFn = null; paused = false; S.al = null; S.sent = new Set(); KINDS.big.size = 24; };
  S.fly = (n, { h = 0, x, w = 6, lit = 0, ahead = 1100, seed = 7 } = {}) => {      // in the air on night n, no tutorial and no half-time story
    S.reset(); __seed(seed); AHEAD = ahead; score = 0; homes = lit ? 30 : 0; hint = 9; seen = { low: 1, high: 1, goose: 1, storm: 1, mid0: 1, mid1: 1, mid2: 1 }; loadNight(n, h); snap = { score, homes }; mode = 'fly'; modeT = 5; ui();
    s.bags = S.bags(w); s.alt = eqAlt(w); if (x) { while (s.x < x) { s.x += 60; camX = s.x - sleighSX; fillWorld(); while (plots[0].x < camX - 900) plots.shift(); } drops = []; }
    if (lit) for (const p of plots) if (p.type === 'house' && p.seed < lit) { p.done = true; p.lit = 1; p.kid = 1; } };
  S.sim = (sec, f) => { for (let i = 0; i < sec * 60; i++) { if (f) f(); update(1 / 120); update(1 / 120); hudStep(1 / 60); toast = null; } };
  S.bot = (keep = 2) => { if (mode !== 'fly' || talk || fin) return; const w = weight(), r = predict(); if (r && r.in && !r.p.done && !S.sent.has(r.p) && Math.abs(r.x - r.p.cx) < r.p.hw * .7 && w > keep) { S.sent.add(r.p); drop(); return true; } };
  S.follow = (c, k = .12, dx = 18, dy = 14) => { S.al = S.al == null ? s.alt : S.al + (s.alt - S.al) * k; __FC = __aim({ fov: 34, ...c, at: [s.x + dx + (c.dx || 0), S.al + dy + (c.dy || 0), 0] }); };
  S.calmSky = () => { geese = []; clouds = []; drops = []; };
};

// The words on the thumbnail. t = 0 is exactly the published picture; afterwards the lettering breathes a little.
export const ART = () => {
  window.__ART = (x, W, H, t) => {
    x.save(); x.globalCompositeOperation = 'copy'; x.filter = 'brightness(.86) contrast(1.32) saturate(1.38)'; x.drawImage(x.canvas, 0, 0); x.restore();   // the moon haze is pretty in motion but too milky for a small picture
    const k = W / 1920, wob = Math.sin(t * 5) * Math.min(1, t * 2); x.save(); x.scale(k, k); x.lineJoin = 'round'; x.textAlign = 'left'; x.textBaseline = 'middle';
    const [gx, gy] = window.__GIFT || [600, 760], b = wob * 9;
    let g = x.createRadialGradient(300, 200, 60, 300, 200, 900); g.addColorStop(0, 'rgba(6,8,34,.6)'); g.addColorStop(1, 'rgba(6,8,34,0)'); x.fillStyle = g; x.fillRect(0, 0, 1920, 1080);
    x.save(); x.globalCompositeOperation = 'lighter'; g = x.createRadialGradient(gx, gy, 20, gx, gy, 330); g.addColorStop(0, 'rgba(255,190,90,.42)'); g.addColorStop(1, 'rgba(255,170,60,0)'); x.fillStyle = g; x.fillRect(gx - 340, gy - 340, 680, 680); x.restore();
    const line = (s, X, Y, z, c0, c1, rot) => { x.save(); x.translate(X, Y); x.rotate(rot); x.font = `700 ${z}px Fredoka`; x.shadowColor = 'rgba(0,0,0,.55)'; x.shadowBlur = 40; x.shadowOffsetY = 16; x.strokeStyle = '#0b0a2c'; x.lineWidth = z * .24; x.strokeText(s, 0, 0); x.shadowColor = 'transparent'; x.strokeStyle = '#fff'; x.lineWidth = z * .075; x.strokeText(s, 0, 0); const f = x.createLinearGradient(0, -z * .4, 0, z * .4); f.addColorStop(0, c0); f.addColorStop(1, c1); x.fillStyle = f; x.fillText(s, 0, 0); x.restore(); };
    line("DON'T", 78, 178 + wob * 5, 236, '#ffffff', '#cfe9ff', -.055); line('DROP IT!', 70, 400 - wob * 5, 236, '#fff27a', '#ff9a1f', -.055);
    const X = gx - 135 - b, Y = gy + 205 + b * .6;   // the arrow to the gift
    const arrow = () => { x.beginPath(); x.moveTo(X - 190, Y + 40); x.quadraticCurveTo(X - 60, Y + 60, X + 70, Y - 48); x.moveTo(X - 24, Y - 62); x.lineTo(X + 82, Y - 60); x.lineTo(X + 78, Y + 46); x.stroke(); }; x.lineCap = 'round'; x.strokeStyle = '#fff'; x.lineWidth = 58; arrow(); x.strokeStyle = '#ff2f3f'; x.lineWidth = 36; arrow(); x.restore(); };
};

export const ACT = {
  // Thumbnail and opening frame: one gift left, about to slide off. Pip only makes this face when the sleigh is nearly empty.
  T00: { rate: () => .2,
    pre: () => { __S.fly(1, { w: 6, ahead: 3000, lit: .85, x: 700, seed: 4 }); __S.calmSky(); s.bags = []; KINDS.big.size = 33; __MOON = [.66, .3, 104]; T00step = u => { airT = 9; s.alt = 372; s.vy = 40; s.tilt = .1; drops = []; blink = 1; bits = [{ t: 'box', kind: 'big', c: 2, x: s.x - 100 - 5 * u, alt: s.alt + 20 - 9 * u, vx: 0, vy: 0, life: 9, max: 9, rot: .5 + .35 * u, vr: 0, ax: .35, still: true }]; }; __S.sim(2.5, () => T00step(0)); },
    step: u => T00step(u),
    cam: u => { __FC = __aim({ at: [s.x - 6, s.alt + 40, 0], yaw: .3 + .07 * u, pitch: .03, dist: 268 - 14 * u, fov: 34, roll: -.07 }); },
    over: (x, W, H, t) => __ART(x, W, H, t) },

  // 1 · The village at night: the camera starts behind the sleigh and swings round to its front
  A01: { pre: () => { __S.fly(0, { w: 6, ahead: 3600, lit: .75, x: 900, seed: 11 }); __S.calmSky(); __S.sim(1.5); },
    step: () => { drops = []; },
    cam: u => { __S.follow(__S.keys([[0, { yaw: -.98, pitch: .2, dist: 760, dx: 150, dy: -40 }], [.55, { yaw: -.55, pitch: .16, dist: 520, dx: 60, dy: -10 }], [1, { yaw: .42, pitch: .02, dist: 300, dx: 22, dy: 0 }]], u)); } },

  // 2 · Moss lies about the reindeer (the game's own dialogue, sneeze included)
  A02: { hud: true,
    pre: () => { __S.reset(); __seed(21); homes = 0; loadNight(0, 0); mode = 'talk'; ui(); hint = 9; speak(STORY.open, () => {}); S2 = 0; __MOON = [.12, .17, 46]; for (let i = 0; i < 12; i++) { update(1 / 60); hudStep(1 / 60); } },
    step: u => { if (u > .56 && !S2) { S2 = 1; talk.i = 1; talk.n = talk.t = 0; } },
    cam: u => { __S.follow(__S.keys([[0, { yaw: .34, pitch: .03, dist: 330, dx: 14, dy: -24 }], [1, { yaw: .1, pitch: .05, dist: 262, dx: 8, dy: -20 }]], u)); } },

  // 3 · Drop, light up a house, bob higher
  A03: { hud: true, pre: () => { __S.fly(0, { w: 7, seed: 31 }); __S.sim(1.0); }, step: () => { toast = null; drops = drops.filter(d => d.x > s.x + 500 || d.x < s.x); __S.bot(2); } },

  // 4 · Three parachute gifts, each one pulls the sleigh lower
  A04: { hud: true,
    pre: () => { __S.fly(0, { w: 3, ahead: 3200, lit: .6, x: 1500, seed: 41 }); __S.calmSky(); __S.sim(.6, () => { drops = []; airT = 9; }); const v = SPD; drops = [[1.0, 'small', 3], [2.05, 'big', 4], [3.3, 'big', 6]].map(([t, kind, w], i) => ({ kind, c: [1, 3, 0][i], x: s.x + v * t, alt: eqAlt(w) + 6, vy: 0, stop: -1, ph: i * 2 })); AHEAD = 0; },
    step: () => { toast = null; airT = 9; for (const d of drops) if (d.x > s.x && d.x - s.x < 80) d.alt += (s.alt + 6 - d.alt) * .2; },
    cam: u => { __S.follow(__S.keys([[0, { yaw: -.72, pitch: .1, dist: 470, dx: 90, dy: -10 }], [1, { yaw: -.3, pitch: .16, dist: 540, dx: 70, dy: 10 }]], u), .06); } },

  // 5 · The last gift goes, and so does the sleigh
  A05: { hud: true, pre: () => { __S.fly(0, { w: 2, x: 2600, seed: 51 }); __S.calmSky(); __S.sim(.8, () => { airT = 9; drops = []; }); D5 = 0; },
    step: (u, t) => { toast = null; airT = 9; if (mode === 'fly') drops = []; if ((t > .45 && D5 < 1) || (t > 1.25 && D5 < 2)) { D5++; drop(); } } },

  // 6 · Down at chimney height: a gift drops in, the whole house wakes up
  B06: { rate: u => u < .2 ? 1 : .55,
    pre: () => { __S.fly(0, { w: 5, ahead: 3200, x: 1200, lit: .55, seed: 61 }); __S.calmSky(); H6 = plots.find(p => p.type === 'house' && p.x > s.x + 620); H6.done = false; H6.lit = 0; H6.kid = 0; H6.seed = .6; s.x = H6.cx - 300; camX = s.x - sleighSX; __S.sent.clear(); for (const p of plots) if (p !== H6) __S.sent.add(p); },
    step: () => { drops = []; airT = 9; __S.bot(0); },
    cam: u => { __FC = __aim({ fov: 36, ...__S.keys([[0, { at: [H6.cx - 20, 235, 0], yaw: .62, pitch: .14, dist: 560 }], [.42, { at: [H6.cx, 175, 0], yaw: .5, pitch: .16, dist: 430 }], [1, { at: [H6.x + 6, 122, 20], yaw: .22, pitch: .1, dist: 400 }]], u) }); } },

  // 7 · A chain of hits under the northern lights
  B07: { hud: true, pre: () => { __S.fly(1, { w: 7, seed: 71 }); __S.sim(1, () => { geese = []; __S.bot(2); }); for (let i = 0; i < 40 && combo < 3; i++) __S.sim(.25, () => { geese = []; __S.bot(2); }); }, step: () => { toast = null; geese = []; __S.bot(1); } },

  // 8 · Geese head on: drop two gifts and jump over them
  B08: { pre: () => { __S.fly(1, { w: 6, ahead: 3400, lit: .6, x: 1200, seed: 81 }); __S.calmSky(); __S.sim(.6, () => { drops = []; geese = []; airT = 9; }); const v = SPD + 50; geese = [[1.6, 0, 0], [1.86, 12, 1.4], [2.12, -8, 2.6], [3.6, 84, 2.2], [3.86, 96, .6]].map(([t, a, ph]) => ({ x: s.x + v * t, a0: eqAlt(6) - 6 + a, alt: eqAlt(6), ph })); D8 = 0; },
    step: (u, t) => { toast = null; airT = 9; drops = []; if ((t > .95 && D8 < 1) || (t > 1.1 && D8 < 2) || (t > 2.9 && D8 < 3) || (t > 3.05 && D8 < 4)) { D8++; drop(); } },
    cam: u => { __S.follow(__S.keys([[0, { yaw: -.95, pitch: .1, dist: 400, dx: 90, dy: 0 }], [.38, { yaw: -.35, pitch: .02, dist: 370, dx: 60, dy: -22 }], [1, { yaw: -.6, pitch: .08, dist: 420, dx: 90, dy: -16 }]], u), .08); } },

  // 9 · Lightning overhead, houses below, one narrow gap
  B09: { hud: true, pre: () => { __S.fly(2, { w: 6, seed: 91 }); while (!(clouds[0] && clouds[0].x0 - s.x < 420)) __S.sim(.1, () => { geese = []; __S.bot(4); if (weight() > 6) drop(); }); bolt = .5; Z9 = 0; },
    step: (u, t) => { toast = null; geese = []; if (t > 2.6 && !Z9) { Z9 = 1; bolt = .02; } if (weight() > 7) drop(); __S.bot(4); } },

  // 10-13 · Four ways to get it wrong
  M10: { hud: true, pre: () => { __S.fly(0, { w: 9, x: 900, seed: 101 }); __S.calmSky(); const p = plots.find(p => p.type === 'house' && p.x > s.x + 300); s.x = p.x - p.w / 2 - 48 - SPD * .32; s.alt = 118; s.bags.push(...__S.bags(2)); camX = s.x - sleighSX; }, step: () => { toast = null; drops = []; } },
  M11: { hud: true, pre: () => { __S.fly(1, { w: 6, x: 900, seed: 111 }); __S.calmSky(); let p; while (!(p = plots.find(p => p.ax && p.x > s.x + 300))) { s.x += 60; fillWorld(); while (plots[0].x < s.x - 900) plots.shift(); } geese = []; s.x = p.ax - 40 - SPD * .32; s.alt = p.at - 14; s.bags = __S.bags(8); camX = s.x - sleighSX; }, step: () => { toast = null; drops = []; if (mode === 'fly') s.vy = 0; } },
  M12: { hud: true, pre: () => { __S.fly(1, { w: 5, x: 2400, seed: 121 }); __S.calmSky(); __S.sim(.3, () => { drops = []; geese = []; }); geese = [{ x: s.x + 50 + (SPD + 50) * .34, a0: s.alt + 2, alt: s.alt, ph: 0 }]; }, step: () => { toast = null; drops = []; } },
  M13: { hud: true, pre: () => { __S.fly(2, { w: 4, x: 2400, seed: 131 }); __S.calmSky(); clouds = [{ x0: s.x - 260, x1: s.x + 1250, base: 452, need: 0, seed: .4 }]; s.alt = 385; s.bags = __S.bags(4); bolt = .1; }, step: (u, t) => { toast = null; drops = []; if (mode === 'fly') { s.vy = 150; if (t > .4) buzz = .5; } } },

  // 14 · Lumi, close, dimmer than on the first night
  C14: { rate: () => .7, pre: () => { __S.fly(2, { w: 5, ahead: 3000, lit: .9, x: 1300, seed: 141 }); __S.calmSky(); __S.sim(1.2, () => { drops = []; geese = []; clouds = []; airT = 9; bolt = 9; }); __MOON = [.17, .2, 58]; },
    step: () => { drops = []; geese = []; clouds = []; airT = 9; bolt = 9; },
    cam: u => { __S.follow(__S.keys([[0, { yaw: .5, pitch: .02, dist: 175, dx: 74, dy: 14 }], [1, { yaw: .24, pitch: -.02, dist: 262, dx: 40, dy: 4 }]], u), .1); } },

  // 15 · One gift, one sleigh, a very large moon
  C15: { rate: () => .75, pre: () => { __S.fly(0, { w: 2, ahead: 3000, lit: .8, x: 1300, seed: 151 }); __S.calmSky(); s.bags = __S.bags(1, 'big'); __S.sim(.8, () => { drops = []; airT = 9; }); X15 = s.x; __MOON = [.5, .42, 196]; },
    step: () => { drops = []; airT = 9; },
    cam: u => { __FC = __aim({ at: [X15 + 190 + 520 * u, s.alt * .25 + 372, 0], yaw: .06, pitch: -.03, dist: 640 - 90 * __S.sm(u), fov: 34 }); } },

  // 16 · The title
  E16: { hud: true, pre: () => { __S.reset(); __seed(161); best = 0; homes = 30; showTitle(); AHEAD = 3000; fillWorld(); for (const p of plots) if (p.type === 'house' && p.seed < .8) { p.done = true; p.lit = 1; p.kid = 1; } for (let i = 0; i < 90; i++) update(1 / 60); hudS.title = 0; },
    cam: u => { __S.follow(__S.keys([[0, { yaw: .5, pitch: .04, dist: 430, dx: 30, dy: 66 }], [1, { yaw: .16, pitch: .1, dist: 610, dx: 30, dy: 84 }]], u), .08); } },
};
