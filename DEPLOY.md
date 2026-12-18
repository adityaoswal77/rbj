# Deploying

The site builds to a folder of plain files (`out/`) and is served by Cloudflare
Workers Static Assets. There is no server and no database — Cloudflare hands the
files straight to the visitor from whichever data centre is nearest them.

## The Worker script (Markdown for agents)

`wrangler.jsonc` has a small `main` (`worker/index.js`), and `run_worker_first`
is set to `["/"]`, so the script runs for the home page and nothing else. Every
other URL — CSS, JS, fonts, images, the 404 — is still served straight from the
assets without invoking it.

What it does: when a request for `/` sends `Accept: text/markdown` (and prefers
it at least as much as `text/html`), it returns `out/index.md` instead of the
HTML, with `Content-Type: text/markdown`, `Vary: Accept` and a `Content-Signal`
header. Everyone else, browsers included, gets the HTML as before. `index.md` is
built from `content.ts` and `site.ts` by `src/app/index.md/route.ts`, so it
always matches the page; its own URL is `noindex` in `_headers`.

Check it after a deploy:

```bash
curl -s -H "Accept: text/markdown" https://rajbhijewellers.com/ | head -5
curl -sI -H "Accept: text/markdown" https://rajbhijewellers.com/ | grep -iE 'content-type|vary'
```

If this is ever dropped in favour of Cloudflare's own **Markdown for Agents**
toggle (a zone setting, plan-gated), remove `main`,
`run_worker_first` and `worker/`.

## Deploying from your machine

```bash
npm install
npx wrangler login     # first time only, opens a browser
npm run deploy         # builds, then uploads
```

`wrangler login` needs a browser, so this has to be run from your own machine —
it cannot be done from a headless environment.

`npm run deploy` runs `npm run build && wrangler deploy`. The build writes `out/`
(and then `scripts/preload-fonts.mjs` adds the per-language font preloads to
its HTML), and wrangler uploads whatever is in it. Anything that builds the site
— including a Cloudflare Git build — must run `npm run build`, not `next build`
on its own, or the pages ship with no font preloads.

To check the config without uploading anything:

```bash
npm run build
npx wrangler deploy --dry-run
```

To preview through Cloudflare's own runtime rather than Next's dev server — worth
doing before a real deploy, because it exercises the same routing and 404
handling as production:

```bash
npm run preview
```

## Deploying automatically from GitHub

Alternative to the CLI, if you would rather not deploy from a laptop. In the
Cloudflare dashboard: **Workers & Pages → Create → Connect to Git**, pick this
repository, then set:

- Build command: `npm run build`
- Output directory: `out`

Every push to the branch then deploys on its own.

## The configuration

```jsonc
{
  "name": "rbj",                          // the Worker in your Cloudflare account
  "compatibility_date": "2026-09-01",
  "assets": {
    "directory": "./out",                 // what Next's build produces
    "html_handling": "auto-trailing-slash",
    "not_found_handling": "404-page"      // serve out/404.html for unknown URLs
  },
  "routes": [
    { "pattern": "rajbhijewellers.com", "custom_domain": true }
  ],
  "workers_dev": false,                   // no rbj.<subdomain>.workers.dev copy
  "preview_urls": false,                  // no per-version preview copies
  "observability": { "enabled": true, "logs": { "invocation_logs": true } }
}
```

**`name` must stay `rbj`.** That is the Worker that already exists in the account
and the one the domain points at. Changing it creates a second, separate Worker
and leaves the live one stale.

`not_found_handling: "404-page"` is right for a static site: an unknown URL gets
the real 404 page with a 404 status, rather than the homepage with a 200. The
alternative, `single-page-application`, would return 200 for every unknown URL,
which is bad for search.

`html_handling: "auto-trailing-slash"` matches Next's `trailingSlash: true`. It is
also the default — it is written out so the pairing is obvious. Do **not** set
`drop-trailing-slash`: every internal link Next emits ends in `/`, so that would
cost a redirect on every page view.

## Security and cache headers

`public/_headers` is copied into `out/` by the build, and Cloudflare reads it as
configuration — it is never served to visitors (verified: `/_headers` returns
404). It sets a Content-Security-Policy, the usual hardening headers, and a
one-year immutable cache on `/_next/static/*`, whose filenames are content-hashed
by Next and so can never go stale.

Verified locally against Cloudflare's own runtime (`npm run preview`): headers
apply to the homepage *and* to 404 responses, the immutable cache header lands
only on hashed assets, and the page loads with zero CSP violations in both
languages.

Two things to know before editing it:

- **Never add `Cache-Control` under `/*`.** Repeating a header name across
  matching blocks comma-joins the values, so `/_next/static/*` would end up with
  two conflicting `Cache-Control` values. HTML is deliberately left on
  Cloudflare's default (`max-age=0, must-revalidate`) so deploys go live at once.
- **The page frames nothing, and the CSP says so.** There is no `frame-src`, so
  `default-src 'self'` applies. The map is a link to Google Maps, not an
  embedded iframe; if one is ever added back, it needs a `frame-src` entry for
  `maps.google.com` and `www.google.com` (the keyless embed redirects between
  them).

`script-src` needs `'unsafe-inline'`. The page has three inline scripts (the
font preloader at the top of `<head>`, the pre-paint language script, and the
JSON-LD block) plus Next's own hydration
scripts, and a static export cannot generate per-request nonces.

`script-src` also lists `https://static.cloudflareinsights.com`. Web Analytics
is switched on in the dashboard, and Cloudflare injects its beacon into the
HTML at the edge; without that entry the CSP blocks it and nothing is counted
(this was the case until it was added). Its reports go to the site's own
`/cdn-cgi/rum`, which `connect-src 'self'` already covers. If you ever turn Web
Analytics off, the entry can go.

The rest of the file is for search engines:

- **`X-Robots-Tag: noindex`** on `/index.txt`, `/__next.*`, `/_not-found/*` and
  `/404/*`. The static export publishes these alongside the page — RSC payloads
  and two copies of the 404 page — and all of them answer 200, so without the
  header they are indexable duplicates (the 404 copies are soft 404s). It is a
  header rather than a `Disallow` in robots.txt on purpose: a disallowed URL can
  still be indexed, because the crawler never gets to read the noindex.
- **`Content-Type: image/png` on `/opengraph-image`.** Next writes the share
  image without a file extension, so Cloudflare cannot infer the type.
- **`Strict-Transport-Security: max-age=31536000`**, without
  `includeSubDomains` or `preload`, so it binds only this hostname and can be
  walked back by lowering `max-age`.

## Scanners and the WAF rule

Bots sweep the whole internet looking for leaked secrets: `/.env`,
`credentials.yml`, `.git/config`, WordPress logins. The biggest burst so far was
on 19 Nov 2026, with about 5,300 requests in one hour, mostly from a bot calling
itself `TLM-Audit-Scanner`. It found nothing, because nothing like that exists
here. The site is only what the build writes to `out/` (html, js, css, txt, xml,
svg, woff2), `.env*` is gitignored and never copied, and there is no server
behind Cloudflare. Unknown paths already get the 404 page, and requests for
static assets are free and unlimited, so a scan costs nothing.

To keep scans out of the analytics anyway, the zone has one custom rule:
**Security → Security rules → Custom rules → "Block vulnerability scanners"**,
action **Block** (added 22 Nov 2026):

```txt
(lower(http.request.uri.path) contains "/." and not starts_with(http.request.uri.path, "/.well-known/"))
or ends_with(lower(http.request.uri.path), ".php")
or ends_with(lower(http.request.uri.path), ".env")
or ends_with(lower(http.request.uri.path), ".yml")
or ends_with(lower(http.request.uri.path), ".ini")
or ends_with(lower(http.request.uri.path), ".sql")
or lower(http.request.uri.path) contains "/wp-"
or lower(http.request.uri.path) contains "package.json"
or lower(http.user_agent) contains "tlm-audit-scanner"
or lower(http.user_agent) contains "l9scan"
```

It matches only paths this site never serves (dotfiles other than
`/.well-known/`, `.php`, `.env`, `.yml`, `.ini`, `.sql`, WordPress paths,
`package.json`) and two scanner user agents. Regex (`matches`) needs the
Business plan, so it uses `contains` and `ends_with`, and `lower()` catches
`/.ENV`-style variants. Checked after deploying it: every scanned path answers
403, while the homepage, every script, stylesheet and font, `robots.txt`,
`sitemap.xml` and `/opengraph-image` still answer 200 and unknown paths still
get the 404 page. **If you ever add a file the rule matches** — a `.yml`, a
dotfile outside `/.well-known/` — change the rule first.

**Bot Fight Mode is on** (found switched on in the dashboard on 24 Nov 2026;
it challenged one request from an Azure IP that day). The original plan was to
leave it off: on the Free plan it cannot be given exceptions — custom rules
cannot skip it — so if it ever challenges WhatsApp's link-preview fetcher or
another tool the shop relies on, the only fix is turning it off (Security →
Settings → Bot fight mode). While it stays on, check a share preview after any
change: paste the URL into Facebook's Sharing Debugger (see "After a deploy").

Left off on purpose:

- **Rate limiting.** The Free plan allows one rule with a fixed 10-second window
  per IP. One homepage load is about 15 requests, and Indian mobile networks put
  many customers behind one shared IP, so any threshold low enough to matter
  would block real visitors before it blocked a scanner.
- **Under Attack Mode.** There is no origin server for a flood to overwhelm.

## The custom domain

rajbhijewellers.com is attached and serving the site (checked 30 Sep 2026).

The Worker config declares the domain, so `npm run deploy` keeps it attached and
the certificate renewed — no DNS editing needed. If it ever has to be re-attached,
note that Cloudflare will refuse while the apex has a CNAME record.

If you would rather do it by hand, it is **Workers & Pages → rbj → Settings →
Domains & Routes → Add → Custom domain**.

### www → apex

A custom domain matches one exact hostname, so the apex will not catch
`www.rajbhijewellers.com`. That part cannot be done from this config file. It is
two settings in the dashboard, both in place since 23 Nov 2026:

1. **DNS** → a **proxied** `AAAA` record: `www` → `100::`. That address is a
   documented placeholder; because the record is proxied, no traffic ever reaches
   it.
2. **Rules → Redirect Rules → "Redirect www to apex"**, made from the "Redirect
   from WWW to root" template: `https://www.*` → `https://${1}`, 301, preserve
   query string on.

`http://www…` takes two hops (Always Use HTTPS runs first, then this rule), which
is harmless. Before this existed, requests naming `www` had nowhere to go and got
a 5xx error — all 20 server errors in the week to 22 Nov 2026 were bots doing
exactly that. If either setting is ever removed, those errors come back.

### After the domain is live

`wrangler.jsonc` now sets:

```jsonc
"workers_dev": false,
"preview_urls": false
```

That retires the `rbj.<your-subdomain>.workers.dev` address, which otherwise
stays publicly crawlable and competes with your real domain in search results.
It also sits outside the zone, so the WAF rule above does not cover it. Deployed
23 Nov 2026: every site path on the workers.dev address now answers Cloudflare
error 1042. (Its `/robots.txt` still answers 200, but that is Cloudflare's own
generic file, not this site's.)

These lines went in only after the domain was confirmed serving (22 Nov 2026).
Turning them off before then would have left the site with no reachable address
at all while the certificate was still being issued — keep that order if the
site is ever moved to a new domain.

**Always Use HTTPS** is on at the zone level (SSL/TLS → Edge Certificates;
checked 22 Nov 2026: `http://` answers 301 to `https://`). HSTS is already sent
by `_headers`, so leave the dashboard HSTS setting off — having both would send
the header twice.

## After a deploy

```bash
curl -sI https://rajbhijewellers.com/ | grep -iE 'content-security|x-frame|cache-control'
curl -sI https://rajbhijewellers.com/nope | head -1        # expect 404, not 200
curl -sI https://www.rajbhijewellers.com/ | head -3        # expect 301 to apex
curl -sI http://rajbhijewellers.com/ | head -3             # expect 301 to https
curl -s https://rajbhijewellers.com/robots.txt | tail -6   # expect Content-Signal and the Sitemap line
curl -sI https://rajbhijewellers.com/index.txt | grep -i x-robots   # expect noindex
curl -sI https://rajbhijewellers.com/opengraph-image | grep -i content-type  # image/png
curl -sI https://rajbhijewellers.com/.env | head -1        # expect 403 (WAF rule)
```

To see what a WhatsApp or Facebook share will look like, paste the URL into
Facebook's Sharing Debugger (developers.facebook.com/tools/debug) — it also
forces a refresh of their cached copy after the share image changes.

Then, by hand:

- Open the site on a phone, not just a laptop — most visitors will be on one.
- Tap **WhatsApp Us** and confirm a chat opens to the right number with the
  message pre-filled.
- Tap **Visit Store** and confirm the map opens on the shop, not the town centre.
- Tap **See on map** under Visit Us and confirm it opens the same listing
  (checked 30 Sep 2026: "RAJBHI JEWELLERS, Main Rd, below Dalvi Hospital").
  Keep the browser console open for CSP errors.
- Switch to मराठी, reload, and confirm it stays in Marathi.

## Rolling back

Every deploy is kept. In the dashboard: **Workers & Pages → rbj → Deployments**,
find the last good one and roll back to it. Nothing needs rebuilding.
