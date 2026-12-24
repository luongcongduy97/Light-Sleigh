// Joins clips, captions and music into the trailer.   node render.mjs --out light-sleigh-trailer.mp4 [--crf 19]
import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { HERE } from './studio.mjs';
import { timeline, FPS } from './shots.mjs';
import { spans, STRIP } from './titles.mjs';

const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i < 0 ? d : process.argv[i + 1]; }, out = path.resolve(HERE, arg('out', 'light-sleigh-trailer.mp4'));
const { segs, total } = timeline(), caps = spans(), inp = [], fc = [], need = [...segs.map(s => `clips/${s.id}.mp4`), ...caps.map(c => `titles/${c.id}.mov`), 'music.wav'].map(f => path.join(HERE, f));
const miss = need.filter(f => !existsSync(f)); if (miss.length) { console.error('Missing:\n' + miss.join('\n')); process.exit(1); }
need.forEach(f => inp.push('-i', f));
segs.forEach((s, i) => fc.push(`[${i}:v]scale=in_color_matrix=bt601:out_color_matrix=bt709:out_range=tv,setparams=colorspace=bt709:color_primaries=bt709:color_trc=bt709,fps=${FPS},settb=1/${FPS},setpts=PTS-STARTPTS,format=yuv420p[v${i}]`));   // the browser hands over BT.601 pictures, HD video is BT.709
let last = 'v0'; segs.slice(1).forEach((s, i) => { fc.push(`[${last}][v${i + 1}]xfade=transition=${s.tin}:duration=${(s.x / FPS).toFixed(5)}:offset=${(s.start / FPS).toFixed(5)}[j${i + 1}]`); last = `j${i + 1}`; });
caps.forEach((c, i) => { const k = segs.length + i; fc.push(`[${k}:v]scale=out_color_matrix=bt709:out_range=tv,format=yuva420p,setpts=PTS-STARTPTS+${c.from.toFixed(5)}/TB[t${i}]`, `[${last}][t${i}]overlay=x=0:y=${c.y - STRIP / 2}:eof_action=pass:format=yuv420[o${i}]`); last = `o${i}`; });
fc.push(`[${last}]fade=t=out:st=${(total / FPS - .7).toFixed(3)}:d=0.7[v]`);
const r = spawnSync('ffmpeg', ['-v', 'error', '-stats', '-y', ...inp, '-filter_complex', fc.join(';'), '-map', '[v]', '-map', `${need.length - 1}:a`, '-frames:v', total, '-c:v', 'libx264', '-preset', arg('preset', 'medium'), '-crf', arg('crf', '19'), '-maxrate', '16M', '-bufsize', '32M', '-pix_fmt', 'yuv420p', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', '-color_range', 'tv', '-c:a', 'aac', '-b:a', '256k', '-movflags', '+faststart', '-metadata', 'title=Light Sleigh trailer', out], { stdio: 'inherit' });
process.exit(r.status);
