# Zero-Day at Launch — Interactive Edition

INDE 410 Engineering Ethics group project: a Telltale-style branching story.
Cast: Mark (CEO) · Alex (Security Engineer) · Charbel (CTO) · Ali (VP of Product & AI) · John (Database Lead)

**Live site:** https://zeroday.mun.org.lb (backup: https://zero-day-at-launch.kofdarc.workers.dev)

## How it works
- `public/`: the website. Title screen, then the Part 1 video, then pick a scenario (A–D), then that scenario's video, then back to the picker.
- `public/story.js`: names, video file names and choice text.
- `src/index.js`: Cloudflare Worker that serves the site and streams videos from the R2 bucket `zero-day-videos`, cached in Cloudflare's edge cache on the custom domain. Re-uploading a video replaces the cached copy automatically.

## Adding the videos
Name the files exactly like this and put them in a `videos/` folder (git ignores it):

| File | Scene |
|---|---|
| `intro.mp4` | Cold open, then the boardroom, up to the choice (0:00–1:40) |
| `ending-a.mp4` | A: The Silent Launch |
| `ending-b.mp4` | B: The Fine-Print Shield |
| `ending-c.mp4` | C: The Scorched Earth |
| `ending-d.mp4` | D: The Principled Pivot (true ending) |

```bash
npm install
npm run upload        # uploads everything in ./videos to R2
```

Tips: export H.264 MP4, 1080p, around 5–8 Mbps, with the "fast start" (web optimized) option on so playback starts before the whole file downloads.
Wrangler uploads files up to about 300 MB each.

## Deploy changes
```bash
npm run deploy
```
