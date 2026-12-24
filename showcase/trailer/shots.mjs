// The timeline of the trailer. Lengths are counted in beats, so every cut lands on the music (96 BPM: 1 beat = 0.625 s, 1 bar = 2.5 s).
// tin: how a shot comes in (cut, fade, fadewhite, fadeblack, circleopen) · x: how long that takes, in frames.
// Captions: *words in stars* are gold. y is the text's centre. capBeats lets a caption run on over the next shots.
export const FPS = 60, BPM = 96, BEAT = 60 / BPM, MAX_SEG = 7;
export const SEGMENTS = [
  { id: 'T00', beats: 4 },
  { id: 'A01', beats: 8, tin: 'fadewhite', x: 18, cap: 'One sleigh. *One lost star.*', y: 930 },
  { id: 'A02', beats: 8, tin: 'fade', x: 20 },
  { id: 'A03', beats: 8, cap: 'Drop a gift. *Fly higher.*', y: 215, cx: 1180 },
  { id: 'A04', beats: 8, cap: 'Catch a gift. *Sink lower.*', y: 930 },
  { id: 'A05', beats: 8, cap: 'Just *never* run empty.', y: 930, capAt: .2 },
  { id: 'B06', beats: 8, tin: 'fadewhite', x: 14, cap: '*Light up* every home', y: 930 },
  { id: 'B07', beats: 8, cap: 'Chain your hits up to *x5*', y: 215, cx: 1180 },
  { id: 'B08', beats: 8, cap: 'Leap over *grumpy geese*', y: 650, cx: 1330 },
  { id: 'B09', beats: 8, cap: 'Stay heavy. *Beat the storm.*', y: 930 },
  { id: 'M10', beats: 3, cap: 'Crash. *Laugh.* Fly again.', y: 930, capBeats: 12 },
  { id: 'M11', beats: 3 },
  { id: 'M12', beats: 3 },
  { id: 'M13', beats: 3 },
  { id: 'C14', beats: 8, tin: 'fadeblack', x: 36, cap: 'Three nights. *One fading star.*', y: 985 },
  { id: 'C15', beats: 8, tin: 'fade', x: 30, cap: 'And one gift you *won\'t want to drop*', y: 930 },
  { id: 'E16', beats: 10, tin: 'fadewhite', x: 24, cap: 'One button. *Play in your browser.*', y: 985, capAt: 1.5 },
];

// Whole frames only: where each shot starts, how long it stays, and how many frames to record (the tail is covered by the next transition).
export function timeline(segs = SEGMENTS) {
  let b = 0; const F = b => Math.round(b * BEAT * FPS);
  const out = segs.map(s => { const start = F(b); b += s.beats; return { ...s, start, len: F(b) - start }; });
  out.forEach((s, i) => { const n = out[i + 1]; s.x = i ? s.x || 1 : 0; s.tin = s.tin || 'fade'; s.frames = s.len + (n ? n.x || 1 : 0); if (s.frames / FPS >= MAX_SEG) throw new Error(`${s.id} is ${s.frames / FPS} s, over the ${MAX_SEG} s limit`); });
  return { segs: out, total: F(b) };
}
