// Cloudflare Worker: serves the static site from /public and streams videos
// from the R2 bucket at /videos/<file>.
//
// Videos are cached in Cloudflare's edge cache (on the custom domain), so after
// the first view each data centre serves them locally instead of reading R2.
// The cache key includes the R2 ETag, so re-uploading a video replaces it
// immediately with no purge needed.

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (url.pathname.startsWith("/videos/")) {
      const key = decodeURIComponent(url.pathname.slice("/videos/".length));
      return serveVideo(request, env, ctx, url, key);
    }
    return env.ASSETS.fetch(request);
  },
};

const CACHE_CONTROL = "public, max-age=86400"; // edge copy (keyed by ETag)
const BROWSER_CACHE_CONTROL = "public, no-cache"; // browser keeps it but re-checks

async function serveVideo(request, env, ctx, url, key) {
  if (!/^[\w.-]+$/.test(key)) return new Response("Not found", { status: 404 });
  if (request.method !== "GET" && request.method !== "HEAD") {
    return new Response("Method not allowed", { status: 405 });
  }

  const head = await env.VIDEOS.head(key);
  if (!head) return new Response("Not found", { status: 404 });

  const headers = baseHeaders(head);
  // Browsers must re-check (cheap, via ETag) so a re-uploaded video shows up right away.
  headers.set("cache-control", BROWSER_CACHE_CONTROL);

  const inm = request.headers.get("if-none-match");
  if (inm && inm.split(",").map((s) => s.trim()).includes(head.httpEtag)) {
    return new Response(null, { status: 304, headers });
  }

  if (request.method === "HEAD") {
    headers.set("content-length", String(head.size));
    return new Response(null, { headers });
  }

  // Edge cache: key is the URL plus the object's ETag.
  const cache = caches.default;
  const cacheUrl = `${url.origin}/videos/${key}?v=${head.etag}`;
  const range = request.headers.get("range");
  const lookup = new Request(cacheUrl, { headers: range ? { range } : {} });

  const cached = await cache.match(lookup);
  if (cached) {
    const res = new Response(cached.body, cached);
    res.headers.set("x-video-cache", "HIT");
    res.headers.set("cache-control", BROWSER_CACHE_CONTROL);
    return res;
  }

  // Miss: store the whole file in the edge cache in the background...
  ctx.waitUntil((async () => {
    const full = await env.VIDEOS.get(key);
    if (!full) return;
    const h = baseHeaders(full);
    h.set("content-length", String(full.size));
    await cache.put(new Request(cacheUrl), new Response(full.body, { headers: h }));
  })());

  // ...and answer this request straight from R2.
  const obj = await env.VIDEOS.get(key, { range: range ? request.headers : undefined });
  if (!obj) return new Response("Not found", { status: 404 });
  headers.set("x-video-cache", "MISS");

  if (range && obj.range) {
    let offset, length;
    if (typeof obj.range.suffix === "number") {
      length = obj.range.suffix;
      offset = obj.size - length;
    } else {
      offset = obj.range.offset ?? 0;
      length = obj.range.length ?? obj.size - offset;
    }
    headers.set("content-range", `bytes ${offset}-${offset + length - 1}/${obj.size}`);
    headers.set("content-length", String(length));
    return new Response(obj.body, { status: 206, headers });
  }

  headers.set("content-length", String(obj.size));
  return new Response(obj.body, { headers });
}

function baseHeaders(obj) {
  const h = new Headers();
  obj.writeHttpMetadata(h);
  h.set("etag", obj.httpEtag);
  h.set("accept-ranges", "bytes");
  h.set("cache-control", CACHE_CONTROL);
  if (!h.has("content-type")) h.set("content-type", "video/mp4");
  return h;
}
