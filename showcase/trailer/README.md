# Light Sleigh: trailer

A music-only YouTube trailer (English on screen, no voice), 71 seconds, 1920x1080 at 60 fps. Recorded live from the game, frame by frame. Every shot stays under 7 seconds and every cut lands on a beat.

| File | What it is |
|---|---|
| `light-sleigh-trailer.mp4` | the finished video (not in git, see below) |
| `thumbnail.jpg` / `thumbnail.png` | the YouTube thumbnail (1280x720 / 1920x1080), the same picture opens the video |
| `storyboard.md` | what each shot shows |
| `shots.mjs` | the timeline: order, length in beats, transitions, captions |
| `acts.mjs` | what happens in each shot (sleigh, geese, storm, camera), plus the thumbnail lettering |
| `studio.mjs` | serves the game with a free 3D camera and a virtual clock added in memory. `index.html` is never changed |
| `capture.mjs` | records the shots, four browsers side by side |
| `titles.mjs`, `thumb.mjs`, `render.mjs` | animated captions, thumbnail, final join |
| `itch.mjs` | the itch.io cover and five screenshots, saved to `../itch/` (about 20 seconds) |
| `music.py` | the original score, synthesised from scratch (needs `numpy`) |
| `fonts/` | Fredoka, used for captions and the game's text while filming (SIL Open Font License) |

## Make it again

Needs Node, Playwright with Chromium (installed globally), ffmpeg and Python with numpy.

```bash
node capture.mjs --preview      # all shots in one contact sheet, preview.jpg (about 20 seconds)
node capture.mjs                # full clips into clips/ (about 25 minutes without a graphics card)
node titles.mjs
python3 music.py music.wav
node thumb.mjs
node render.mjs --out light-sleigh-trailer.mp4
```

Redo single shots with `--only B08,M13`, with or without `--preview`. If `studio.mjs` says a patch no longer fits, the game's camera code has changed: update the matching line in `PATCHES`.

The video, clips and other large files are left out of git on purpose.
