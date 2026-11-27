# Zero-Day at Launch — Interactive Edition

INDE 410 Engineering Ethics group project: a Telltale-style branching story.
Cast: Mark (CEO) · Alex (Security Engineer) · Charbel (CTO) · Ali (VP of Product & AI) · John (Database Lead)

**Live site:** https://zero-day-at-launch.kofdarc.workers.dev

## How it works
- `public/`: the website (title, then intro, then a 10-second choice, then one of 4 endings, then a lessons card, with rewind).
- `public/story.js`: all script text, cast names and ending lessons. Edit names here.
- `src/index.js`: Cloudflare Worker that serves the site and streams videos from the R2 bucket `zero-day-videos` (range requests, cached at the edge).
- If a scene's video isn't uploaded yet, that scene plays as text ("story mode"), so the site always works.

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
