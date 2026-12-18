/**
 * Markdown for Agents — content negotiation for the home page.
 *
 * Runs only for `/` (see `run_worker_first` in wrangler.jsonc); every other URL
 * is still served straight from the assets without touching this script. A
 * request that prefers `text/markdown` gets out/index.md (built from the same
 * dictionaries as the page, by src/app/index.md/route.ts); everyone else gets
 * the HTML exactly as before. `Vary: Accept` goes on both so a cache keeps the
 * two apart.
 */

/** True when the client asks for markdown at least as strongly as HTML. */
function prefersMarkdown(accept) {
  if (!accept) return false;
  const q = { md: 0, html: 0 };
  for (const part of accept.split(",")) {
    const [type, ...params] = part.trim().toLowerCase().split(";");
    const weight = params.map((p) => p.trim()).find((p) => p.startsWith("q="));
    const value = weight ? Number(weight.slice(2)) : 1;
    if (Number.isNaN(value)) continue;
    if (type === "text/markdown") q.md = Math.max(q.md, value);
    else if (type === "text/html") q.html = Math.max(q.html, value);
  }
  return q.md > 0 && q.md >= q.html;
}

export default {
  /**
   * @param {Request} request
   * @param {{ ASSETS: { fetch: (r: Request | URL | string) => Promise<Response> } }} env
   */
  async fetch(request, env) {
    const readOnly = request.method === "GET" || request.method === "HEAD";

    if (readOnly && prefersMarkdown(request.headers.get("Accept"))) {
      const asset = await env.ASSETS.fetch(new Request(new URL("/index.md", request.url), request));
      if (asset.ok) {
        const headers = new Headers(asset.headers);
        headers.set("Content-Type", "text/markdown; charset=utf-8");
        headers.set("Vary", "Accept");
        headers.set("Content-Signal", "search=yes, ai-input=no, ai-train=no");
        headers.delete("ETag");
        // noindex belongs to the /index.md URL itself, not to the page at /.
        headers.delete("X-Robots-Tag");
        return new Response(asset.body, { status: 200, headers });
      }
    }

    const res = await env.ASSETS.fetch(request);
    const out = new Response(res.body, res);
    out.headers.append("Vary", "Accept");
    return out;
  },
};
