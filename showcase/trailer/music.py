#!/usr/bin/env python3
"""Original score for the trailer: a cosmic Christmas lullaby that turns into a sleigh ride. Synthesised from nothing but maths (needs numpy).
96 BPM, D major with borrowed Bb and C. Section borders match shots.mjs: every cut is on a beat.   python3 music.py out.wav [seed]"""
import sys, wave
import numpy as np

SR, BPM = 48000, 96
BEAT = 60 / BPM; BAR = 4 * BEAT; BEATS = 114; N = int(round(BEATS * BEAT * SR)); TAIL = 6 * SR
rng = np.random.default_rng(int(sys.argv[2]) if len(sys.argv) > 2 else 1225)
NOTE = {n: i for i, n in enumerate(['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'])}; NOTE['Bb'] = 10
hz = lambda n: 440 * 2 ** ((NOTE[n[:-1]] + 12 * (int(n[-1]) + 1) - 69) / 12)

class Bus:
    def __init__(self): self.b = np.zeros((2, N + TAIL))
    def add(self, x, t, g=1., pan=0.):
        i = int(round(t * SR)); x = np.atleast_2d(x)
        if i < 0: x = x[:, -i:]; i = 0
        n = min(x.shape[1], self.b.shape[1] - i)
        if n <= 0: return
        a = (pan + 1) * np.pi / 4; L, R = (x[0], x[-1]); self.b[0, i:i + n] += L[:n] * g * np.cos(a) * 1.414; self.b[1, i:i + n] += R[:n] * g * np.sin(a) * 1.414
dry, bells, pads, low, drums, rev = (Bus() for _ in range(6))      # rev = what is sent to the big hall
T = lambda d: np.arange(int(d * SR)) / SR
def eq(x, lo=0, hi=1e9, slope=2):                                   # gentle zero-phase filter
    n = 1 << int(np.ceil(np.log2(x.shape[-1] + 1))); X = np.fft.rfft(x, n); f = np.fft.rfftfreq(n, 1 / SR); H = np.ones_like(f)
    if lo: H *= 1 / np.sqrt(1 + (lo / np.maximum(f, 1e-3)) ** (2 * slope))
    if hi < 1e8: H *= 1 / np.sqrt(1 + (f / hi) ** (2 * slope))
    return np.fft.irfft(X * H, n)[..., :x.shape[-1]]

# ---- instruments
def box(f, v=1., long=1.):                                          # music box / celesta
    t = T(2.6 * long); k = 1.9 / long; y = np.zeros_like(t)
    for r, a, d in ((1, 1, 1), (2.001, .22, 1.6), (3.93, .34, 4.2), (6.27, .12, 8), (9.1, .06, 14)):
        if f * r < 16000: y += a * np.sin(2 * np.pi * f * r * t + r) * np.exp(-t * k * d)
    return y * np.minimum(t / .0015, 1) * v * .3
def glock(f, v=1.):
    t = T(3.2); y = sum(a * np.sin(2 * np.pi * f * r * t) * np.exp(-t * d) for r, a, d in ((1, 1, 1.5), (2.756, .3, 4), (5.404, .16, 9)) if f * r < 18000)
    return y * np.minimum(t / .001, 1) * v * .22
def cycle(amps, m=4096): x = np.arange(m) / m; return sum(a * np.sin(2 * np.pi * (k + 1) * x + k * k * .7) for k, a in enumerate(amps) if a)
def ensemble(f, d, table, voices=6, spread=9, vib=.0025, at=.6, rl=1.1):  # detuned choir of one waveform, stereo
    t = T(d + rl); out = np.zeros((2, len(t))); m = len(table)
    for i in range(voices):
        c = (i / (voices - 1) - .5) * 2 * spread + rng.normal(0, 1.2); w = f * 2 ** (c / 1200) * (1 + vib * np.sin(2 * np.pi * (4.4 + rng.random()) * t + rng.random() * 7) * np.minimum(t / 1.2, 1))
        ph = (np.cumsum(w) / SR + rng.random()) * m; j = ph.astype(np.int64); fr = ph - j; y = table[j % m] * (1 - fr) + table[(j + 1) % m] * fr; p = (i / (voices - 1)) * np.pi / 2; out[0] += y * np.cos(p); out[1] += y * np.sin(p)
    env = np.minimum(t / at, 1) ** 1.5 * np.clip((d + rl - t) / rl, 0, 1) ** 1.6; return out * env / voices
def warm(f, bright=1.): return cycle([k ** -1.25 * np.exp(-((k * f) / (1500 * bright)) ** 1.4) if k * f < 9000 else 0 for k in range(1, 40)])
def ooh(f, open_=0.):                                               # sung vowel, from "oo" to "ah"
    F = [(350 + 350 * open_, 90, 1), (780 + 330 * open_, 110, .55), (2450, 180, .14), (3300, 220, .08)]
    return cycle([(sum(a * np.exp(-((k * f - c) / (2.2 * b)) ** 2) for c, b, a in F) + .05) * k ** -.45 if k * f < 5200 else 0 for k in range(1, 40)])
def bass(f, d, v=1.): t = T(d + .08); return (np.sin(2 * np.pi * f * t) + .35 * np.sin(4 * np.pi * f * t) * np.exp(-t * 5) + .16 * np.sin(6 * np.pi * f * t) * np.exp(-t * 9)) * np.minimum(t / .006, 1) * np.exp(-t * .9) * np.clip((d + .08 - t) / .08, 0, 1) * v * .5
def kick(v=1.): t = T(.42); return np.sin(2 * np.pi * (46 * t + 9.5 * (1 - np.exp(-t * 26)) / 2.6)) * np.exp(-t * 8.5) * np.minimum(t / .001, 1) * v + rng.normal(0, 1, len(t)) * np.exp(-t * 300) * .12 * v
def boom(v=1.): t = T(2.6); return np.sin(2 * np.pi * (36 * t + 7 * (1 - np.exp(-t * 11)) / 3)) * np.exp(-t * 2.1) * np.minimum(t / .003, 1) * v
def clap(v=1.):
    t = T(.34); e = sum(np.exp(-np.maximum(t - o, 0) * 160) * (t >= o) for o in (0, .011, .021)) * .5 + np.exp(-t * 17) * .6; return eq(np.stack([rng.normal(0, 1, len(t)) for _ in '12']), 900, 7500) * e * v * .5
JING = [(f, rng.random() * 7, rng.uniform(16, 30)) for f in rng.uniform(4300, 11800, 22)]
def jingle(v=1., k=1.):                                             # a strap of sleigh bells: many tiny inharmonic bells, not quite together
    t = T(.36); out = np.zeros((2, len(t)))
    for i, (f, p, d) in enumerate(JING): o = rng.uniform(0, .02); y = np.sin(2 * np.pi * f * rng.uniform(.997, 1.003) * t + p) * np.exp(-np.maximum(t - o, 0) * d * k) * (t >= o); out[i % 2] += y; out[1 - i % 2] += y * .35
    return out * v * .04
def crash(v=1., d=3.): t = T(d); return eq(np.stack([rng.normal(0, 1, len(t)) for _ in '12']), 3800, 13000) * np.exp(-t * 1.7) * np.minimum(t / .002, 1) * v * .16
def riser(d, v=1.):                                                 # breath of space: noise that opens up, with a cluster gliding an octave
    t = T(d); u = t / d; y = np.zeros((2, len(t))); bands = np.geomspace(300, 9000, 9)
    for i, c in enumerate(bands): y += eq(np.stack([rng.normal(0, 1, len(t)) for _ in '12']), c * .8, c * 1.25, 3) * np.exp(-((u * 8.6 - i) / 1.1) ** 2)
    for k, n in enumerate(('D4', 'A4', 'E5')): y += np.sin(2 * np.pi * np.cumsum(hz(n) * 2 ** u) / SR + k) * .16 * u
    return y * u ** 1.7 * v * .4

# ---- harmony, one chord a bar: bass, pad notes, notes for the arpeggio
C = {'D': ('D2', 'A3 D4 E4 F#4 A4', 'D5 E5 F#5 A5'), 'A/C#': ('C#2', 'A3 C#4 E4 B4', 'C#5 E5 A5 B5'), 'Bm': ('B1', 'F#3 B3 C#4 D4 F#4', 'B4 D5 F#5 C#6'), 'G': ('G1', 'G3 B3 D4 F#4 A4', 'B4 D5 F#5 A5'),
     'F#m': ('F#1', 'F#3 A3 C#4 E4', 'A4 C#5 E5 F#5'), 'D/F#': ('F#1', 'A3 D4 E4 A4', 'D5 F#5 A5 E6'), 'Em': ('E2', 'G3 B3 D4 F#4', 'B4 E5 F#5 G5'), 'A': ('A1', 'G3 B3 D4 E4', 'A4 D5 E5 B5'),
     'Bb': ('A#1', 'F3 A3 D4 E4', 'A4 D5 F5 E6'), 'C': ('C2', 'G3 B3 D4 E4', 'G4 D5 E5 B5')}
SONG = ['D', 'D', 'Bm', 'G', 'A', 'D', 'F#m', 'G', 'A', 'G', 'A', 'D', 'A/C#', 'Bm', 'G', 'D/F#', 'G', 'Em', 'A', None, None, None, 'D', 'G', 'Bb', 'C', 'D', 'G', 'D']
at = lambda bar, eighth=0.: bar * BAR + eighth * BEAT / 2

def pad(name, t, bars, level, bright=1., choir=0., open_=.2, atk=.7):
    d = bars * BAR
    for n in C[name][1].split():
        f = hz(n); x = ensemble(f, d, warm(f, bright), at=atk) * .2; pads.add(x, t, level); rev.add(x, t, level * .35)
        if choir: y = ensemble(f * (2 if f < 230 else 1), d, ooh(f * (2 if f < 230 else 1), open_), 7, 14, .005, at=atk * 1.3) * .2; pads.add(y, t, choir); rev.add(y, t, choir * .9)

# the melody, written for this trailer: (eighth note, length, note)
M = {1: '0:A5 3:D6 6:E6', 2: '0:C#6 3:A5 5:F#5 6:E5', 3: '0:F#5 3:B5 6:C#6', 4: '0:B5 2:A5 4:E5', 5: '0:D6 3:F#6 6:E6', 6: '0:C#6 3:E6 5:D6 6:A5', 7: '0:B5 3:D6 6:F#6', 8: '0:E6 3:D6 5:B5 6:E6'}
def tune(bar, m, inst=box, oct_=1., v=1., send=.55, pan=.1):
    for tok in M[m].split():
        e, n = tok.split(':'); f = hz(n) * oct_; t = at(bar, float(e)) + rng.normal(0, .003); vv = v * rng.uniform(.88, 1) * (1.08 if e == '0' else 1); x = inst(f, vv); bells.add(x, t, 1, pan); rev.add(x, t, send, -pan)
def arp(bar, name, v, pat=(0, 1, 2, 3, 2, 1, 3, 2), step=1., oct_=1.):
    ns = [hz(n) * oct_ for n in C[name][2].split()]; k = int(8 / step)
    for i in range(k): x = box(ns[pat[i % len(pat)]], v * (1 if i % 4 == 0 else .72) * rng.uniform(.85, 1), .42); t = at(bar, i * step); p = .6 * (-1) ** i; bells.add(x, t, 1, p); bells.add(x, t + BEAT * .75, .3, -p); bells.add(x, t + BEAT * 1.5, .12, p); rev.add(x, t, .3)
def stars(t0, t1, n, v=.35, ns=('A6', 'D7', 'E7', 'F#7', 'B6', 'C#7')):                                        # far twinkles
    for t in rng.uniform(t0, t1, n): f = hz(rng.choice(ns)); x = glock(f, v * rng.uniform(.3, 1)); p = rng.uniform(-.9, .9); bells.add(x, t, .35, p); rev.add(x, t, 1., p)
def sleigh(bar, v, sixteenth=False, beats=4):
    for i in range(beats * (4 if sixteenth else 2)): e = i * (.5 if sixteenth else 1); a = 1 if e % 2 == 0 else .55 if e % 1 == 0 else .3; x = jingle(v * a * rng.uniform(.85, 1.1)); drums.add(x, at(bar, e) + rng.normal(0, .002), 1, .15); rev.add(x, at(bar, e), .12)
KICKS = []
def hit_kick(t, v=1.): drums.add(kick(v), t, .8); KICKS.append((t, v))
def line(bar, name, pat, v=1.):
    r = hz(C[name][0]); r = r * 2 if r < 41 else r
    for e, d, o in pat: low.add(bass(r * o, d * BEAT / 2, v), at(bar, e), 1)

# 0 · thumbnail: the picture must sound awake from the very first frame
pad('D', 0, 1, .8, 1.3, .5, atk=.02); drums.add(boom(.9), 0); rev.add(crash(.6), 0, .5); drums.add(crash(.5), 0)
for i, n in enumerate('D5 A5 D6 F#6 A6 E7'.split()): x = glock(hz(n), .9); bells.add(x, i * .045, 1, -.6 + i * .24); rev.add(x, i * .045, .8)
stars(.6, 2.5, 7); sleigh(0, .55)
# 1-4 · village and dialogue: music box alone with the sky
for b in range(1, 5): pad(SONG[b], at(b), 1, .6, .75 + b * .06, .22 + .04 * b, .1); tune(b, b, v=.95); stars(at(b), at(b + 1), 4); low.add(bass(hz(C[SONG[b]][0]), BAR * .95, .5), at(b))
for b in (3, 4): sleigh(b, .32)
# 5-8 · the rules: a light trot
for b in range(5, 9):
    pad(SONG[b], at(b), 1, .55, 1., .2, .2); tune(b, b, v=.95); arp(b, SONG[b], .36); sleigh(b, .6); line(b, SONG[b], ((0, 2.6, 1), (3, 1, 1), (4, 1.6, 1), (6, 1.4, 1.5)), .8)
    for e in (0, 4): hit_kick(at(b, e), .62)
    drums.add(clap(.22), at(b, 2)); drums.add(clap(.24), at(b, 6)); rev.add(clap(.2), at(b, 6), .3)
# 9-10 · never run empty: the floor goes away, everything drifts upwards
pad('G', at(9), 1, .55, .9, .5, .2); pad('A', at(10), 1, .6, 1.3, .6, .7); drums.add(boom(.6), at(9)); stars(at(9), at(11), 12, .4)
for i, n in enumerate('D5 E5 F#5 A5 B5 D6 E6 F#6 A6 B6 D7 E7 F#7 A7'.split()): x = box(hz(n), .6 - .02 * i); t = at(9, 1 + i * .75); bells.add(x, t, 1, -.7 + i * .1); rev.add(x, t, .7)
z = riser(BAR * 1.5, .85); dry.add(z, at(9, 4), 1); rev.add(z, at(9, 4), .25)
for i in range(8): drums.add(clap(.1 + .035 * i), at(10, 4 + i * .5), .8)
# 11-18 · the ride
for b in range(11, 19):
    n = SONG[b]; pad(n, at(b), 1, .62, 1.7, .5, .75, .12); arp(b, n, .36, (0, 2, 1, 3, 2, 3, 1, 2, 0, 3, 1, 2, 3, 2, 1, 3), .5, 1.); sleigh(b, .95, True); m = (b - 11) % 8 + 1
    tune(b, m, glock, 1., .95, .5, -.1); tune(b, m, box, .5, .85, .3, .25); line(b, n, ((0, 1.5, 1), (1.5, .5, 2), (2, 1, 1), (3, 1, 2), (4, 1.5, 1), (5.5, .5, 2), (6, 1, 1), (7, 1, 1.5)), 1.)
    for e in (0, 2, 4, 6): hit_kick(at(b, e), 1. if e % 4 == 0 else .9)
    if b % 2: hit_kick(at(b, 7), .6)
    for e in (2, 6): x = clap(.62); drums.add(x, at(b, e)); rev.add(x, at(b, e), .35)
for b in (11, 15): x = crash(.85); drums.add(x, at(b)); rev.add(x, at(b), .4)
drums.add(boom(.8), at(11)); z = riser(BAR, .5); dry.add(z, at(18), 1)
for i, e in enumerate((6, 6.5, 7, 7.5)): drums.add(clap(.3 + .1 * i), at(18, e))
# 19-21 · four crashes, three beats each: the band trips exactly when the sleigh does (half a beat after the cut), the music box carries on regardless
for i, (n, fig) in enumerate((('G', 'B5 A5 G5 D5'), ('A', 'C#6 B5 A5 E5'), ('Bb', 'D6 C6 Bb5 F5'), ('C', 'E6 D6 C6 G5'))):
    t = at(19) + i * 3 * BEAT; hit_kick(t, .9); s = t + BEAT / 2; hit_kick(s, 1.); drums.add(boom(.55), s); x = crash(.7, 1.4); drums.add(x, s); rev.add(x, s, .35)
    for q in C[n][1].split(): f = hz(q); x = ensemble(f, .28, warm(f, 2.4), at=.004, rl=.35) * .3; pads.add(x, s, 1.); rev.add(x, s, .5)
    r = hz(C[n][0]); low.add(bass(r if r > 41 else r * 2, BEAT, 1.1), s)
    for j, q in enumerate(fig.split()): x = box(hz(q), .95); u = t + (1 + j * .5) * BEAT; bells.add(x, u, 1, .3 - j * .2); rev.add(x, u, .5)
    for j in range(6): x = jingle(.9 if j % 2 == 0 else .5); drums.add(x, t + j * BEAT / 2)
    drums.add(clap(.55), t + 2 * BEAT)
# 22-25 · the fading star, then the moon: only the box, slower, and the choir
for b, m in ((22, 1), (23, 3), (24, 0), (25, 0)):
    pad(SONG[b], at(b), 1, .55 if b < 24 else .7, .7 + .25 * (b - 22), .4 + .14 * (b - 22), .1 + .22 * (b - 22), .5); low.add(bass(hz(C[SONG[b]][0]), BAR * .96, .55), at(b)); stars(at(b), at(b + 1), 6, .4, ('A6', 'D7', 'E7') if b > 23 else ('A6', 'D7', 'F#7', 'B6'))
    if m: tune(b, m, v=1., send=.8)
for e, n in ((0, 'D6'), (3, 'F6'), (6, 'E6'), (8, 'D6'), (11, 'E6'), (14, 'G6')): x = box(hz(n), 1., 1.3); bells.add(x, at(24, e), 1, .1); rev.add(x, at(24, e), .85)
for b in (24, 25): sleigh(b, .28 + .2 * (b - 24))
z = riser(BAR * 1.5, .7); dry.add(z, at(24, 4), 1); rev.add(z, at(24, 4), .3)
# 26-28 · the title
drums.add(boom(1.), at(26)); x = crash(1., 3.6); drums.add(x, at(26)); rev.add(x, at(26), .5)
for b in (26, 27):
    pad(SONG[b], at(b), 1, .8, 1.7, .75, .85, .06); arp(b, SONG[b], .36, (0, 2, 1, 3, 2, 3, 1, 2, 0, 3, 1, 2, 3, 2, 1, 3), .5); sleigh(b, .95, True); line(b, SONG[b], ((0, 3, 1), (3, 1, 2), (4, 2, 1), (6, 2, 1.5)), 1.)
    tune(b, 5 if b == 26 else 7, glock, 1., 1., .6, -.1); tune(b, 5 if b == 26 else 7, box, .5, .9, .4, .25)
    for e in (0, 4): hit_kick(at(b, e), 1.)
    for e in (2, 6): x = clap(.5); drums.add(x, at(b, e)); rev.add(x, at(b, e), .4)
pad('D', at(28), .5, .8, 1.2, .75, .6, .03); low.add(bass(hz('D2'), 2.4, 1.1), at(28)); drums.add(boom(.8), at(28)); drums.add(jingle(1.2, .5), at(28))
for i, n in enumerate('D5 A5 D6 E6 F#6 A6 D7'.split()): x = glock(hz(n), .85); bells.add(x, at(28) + i * .05, 1, -.6 + i * .2); rev.add(x, at(28) + i * .05, .8)

# ---- the hall: dark at the edges, 4.8 s long, plus an octave-up halo made by the choir
t = T(4.8); ir = np.stack([rng.normal(0, 1, len(t)) for _ in '12']); ir = eq(ir, 220, 9000) * np.exp(-t * 1.9) * .5 + eq(ir, 220, 2600) * np.exp(-t * 1.15) * .6; ir *= np.minimum(t / .03, 1); ir /= np.sqrt((ir ** 2).sum(axis=1, keepdims=True))
n = 1 << int(np.ceil(np.log2(N + TAIL + len(t)))); wet = np.fft.irfft(np.fft.rfft(rev.b, n) * np.fft.rfft(ir, n), n)[:, :N + TAIL]; wet = np.roll(wet, int(.024 * SR), axis=1)
duck = np.ones(N + TAIL); e = 1 - np.exp(-T(.36) / .11)
for k, v in KICKS: i = int(k * SR); m = min(len(e), len(duck) - i); duck[i:i + m] = np.minimum(duck[i:i + m], 1 - .5 * v * (1 - e[:m]))
mix = eq(pads.b, 130) * .95 * duck + low.b * .62 * duck + bells.b * .92 + drums.b * .72 + dry.b * .5 + wet * .62 * (.45 + .55 * duck)
mix = eq(mix, 28)[:, :N]; lv = np.interp(np.arange(N) / SR, [at(x) for x in (0, .9, 1.1, 5, 5.2, 9, 9.3, 10.98, 11, 21.9, 22.2, 24, 25.98, 26, 28.5)], [.8, .7, .5, .56, .72, .76, .56, .8, 1, 1, .46, .52, .8, 1, 1]); mix *= lv; tt = np.arange(N) / SR; mix *= np.clip((N / SR - tt) / 1.1, 0, 1) ** 1.3 * np.minimum(tt / .004, 1)
mix /= np.percentile(np.abs(mix), 99.7); mix = np.tanh(mix * .7) / np.tanh(1.25); mix *= .8 / np.abs(mix).max()
out = sys.argv[1] if len(sys.argv) > 1 else 'music.wav'
with wave.open(out, 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(mix, -1, 1).T * 32767).astype('<i2').tobytes())
S = lambda a, b: 20 * np.log10(np.sqrt((mix[:, int(at(a) * SR):int(min(at(b) * SR, N))] ** 2).mean()) + 1e-9)
print(f'{N / SR:.2f} s', {k: round(float(S(*v)), 1) for k, v in dict(thumb=(0, 1), village=(1, 5), rules=(5, 9), empty=(9, 11), ride=(11, 19), crash=(19, 22), star=(22, 26), title=(26, 28.5)).items()})
