// Cloudflare Worker: serves the static site from /public and streams videos
// from the R2 bucket at /videos/<file>, with byte-range support so videos
// start instantly and can be scrubbed.

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname.startsWith("/videos/")) {
      return serveVideo(request, env, decodeURIComponent(url.pathname.slice("/videos/".length)));
    }
    return env.ASSETS.fetch(request);
  },
};

async function serveVideo(request, env, key) {
  if (!/^[\w.-]+$/.test(key)) return new Response("Not found", { status: 404 });
  if (request.method !== "GET" && request.method !== "HEAD") {
    return new Response("Method not allowed", { status: 405 });
  }

  const headers = new Headers({
    "accept-ranges": "bytes",
    // Browsers and Cloudflare's edge keep a copy for a day.
    "cache-control": "public, max-age=86400",
  });

  if (request.method === "HEAD") {
    const head = await env.VIDEOS.head(key);
    if (!head) return new Response(null, { status: 404 });
    head.writeHttpMetadata(headers);
    headers.set("etag", head.httpEtag);
    headers.set("content-length", String(head.size));
    return new Response(null, { headers });
  }

  const hasRange = request.headers.has("range");
  const obj = await env.VIDEOS.get(key, {
    range: hasRange ? request.headers : undefined,
    onlyIf: request.headers,
  });
  if (!obj) return new Response("Not found", { status: 404 });

  obj.writeHttpMetadata(headers);
  headers.set("etag", obj.httpEtag);
  if (!headers.has("content-type")) headers.set("content-type", "video/mp4");

  // Precondition matched (e.g. If-None-Match): nothing changed.
  if (!("body" in obj)) return new Response(null, { status: 304, headers });

  if (hasRange && obj.range) {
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
