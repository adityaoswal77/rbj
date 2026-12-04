# Outstanding

Things the site still needs. Grouped by who can do them.

## Needed from the shop

- [ ] **Street address — Marathi landmark (optional).** The English matches
      the Google listing ("Main Rd, near Dalvi Hospital, Kumbharwada", live
      23 Nov 2026). The Marathi first line is just "मेन रोड" — the duplicate
      सासवड is gone — so it has no landmark. If wanted, have a Marathi speaker
      write the Dalvi Hospital / Kumbharwada part.
      → `src/lib/site.ts`, `address.line1.mr`
- [x] **PIN code.** 412301 matches the Google listing.
- [ ] **Confirm opening hours.** Currently Mon–Sat 10:30–20:30, Sun 10:30–14:00 —
      a guess, not your actual hours. Include any weekly off or festival closures.
      → `src/lib/content.ts`, `visit.hours` in both `en` and `mr`
      Once confirmed, also add them to the structured data (see below).
- [x] **Photographs.** Every slot on the page now shows one of the shop's own
      pieces (2 Dec 2026). See `CONTENT.md` → "Photographs and brand".
- [ ] **A shopfront photograph** (optional). Visit Us shows gold bangles for
      now; a photo of the shop itself would help people find it.
- [ ] **A silver photograph** (optional). The Silver Jewellery card was
      replaced by Chains & Pendants on 4 Dec 2026, because the only silver photo
      (a pendant held on fingertips) did not cut out well. Payal, jodvi or a
      silver pendant laid on a plain dark cloth would let it come back: add it
      to `IMAGES` in `components/sections/Collections.tsx` and restore the
      `silver` entry in `src/lib/content.ts` (both languages).

## Needs someone with the accounts — cannot be done from this repo

- [ ] **Google Search Console.** Add a *Domain* property for
      rajbhijewellers.com (verify by DNS TXT record in Cloudflare), then submit
      `https://rajbhijewellers.com/sitemap.xml`. Afterwards, check the Pages
      report for anything "Crawled – currently not indexed".
- [ ] **Bing Webmaster Tools.** Import the site straight from Search Console,
      which also submits the sitemap.
- [ ] **Google Business Profile.** Claim it if it is not already, and make the
      name, address, phone and hours match this site exactly. Add the website
      link, photographs, and categories (Jewellery store; Gold dealer). For a
      local shop this drives more visits than the website itself does.
- [x] **Always Use HTTPS.** On — checked 22 Nov 2026: `http://` answers 301 to
      `https://`. (The HSTS header in `_headers` covers repeat visitors; this
      covers the first visit.)
- [x] **www.** `www.rajbhijewellers.com` now 301s to the same path on the apex,
      query string kept (proxied `AAAA www → 100::` plus a redirect rule, set
      up 23 Nov 2026). This also ends the 5xx errors bots were getting on www.
      See `DEPLOY.md` → "www → apex".
- [x] **Retire the workers.dev address.** `workers_dev` and `preview_urls` are
      `false` in `wrangler.jsonc`, deployed 23 Nov 2026. Every site path on
      `rbj.oswaluxd.workers.dev` now answers Cloudflare error 1042.
- [x] **Block vulnerability scanners.** A WAF custom rule blocks `.env`-style
      probes and two scanner user agents (added 22 Nov 2026); on 24 Nov it
      blocked 258 requests from one scanner in under a minute. Rate limiting is
      off on purpose. See `DEPLOY.md` → "Scanners and the WAF rule".
- [ ] **Decide on Bot Fight Mode.** It was found switched on on 24 Nov 2026,
      against the original plan to leave it off. Either keep it and confirm
      WhatsApp/Facebook link previews still work (Facebook's Sharing Debugger),
      or switch it off in Security → Settings. See `DEPLOY.md`.
- [ ] **Check the WhatsApp number receives messages.** Open the site on a phone
      and tap WhatsApp Us — it should open a chat with a message already typed.
- [ ] **Look at Web Analytics in a week.** It was switched on in the dashboard but
      the site's CSP was blocking its script, so it recorded nothing until the
      fix in this release. Numbers start from the next deploy.

## Worth doing

- [x] **Marathi proofread.** First-pass corrections applied 2026-11-27. The Marathi copy was written to read naturally rather
      than as a literal translation of the English. Someone who speaks it daily
      should read it once — particularly the About story, the collection
      descriptions (the "चेन व पेंडंट" and "सोन्याच्या व रत्नांच्या अंगठ्या" cards
      are new on 4 Dec 2026) and the 404 page.
- [ ] **The logo itself.** The site's colours and the Elite Gold Craft tagline
      now follow the shop's brand graphic (maroon and gold, crown-and-diamond
      emblem). The graphic we have is a 359px phone screenshot, too small to
      use as artwork. With the original file — ideally SVG, or a PNG at least
      1000px wide — the emblem can replace the typed wordmark in
      `src/components/ui/Logo.tsx` and the tab icon at `src/app/icon.svg`.
- [ ] **A photographic share image.** `app/opengraph-image.tsx` renders a
      typographic card in the brand's maroon and gold. A photo version must be
      a compressed `app/opengraph-image.jpg` (1200×630, under ~300 KB for
      WhatsApp) — the renderer only writes PNG, and with a photo that came to
      1 MB.
- [ ] **Finish the structured data** once the details are confirmed:
      `openingHoursSpecification` (only once the hours are real — marking up a
      guess puts wrong hours into Google) and `priceRange`. `geo`,
      `alternateName` and `image` are done.
- [x] **Marathi address.** The address now switches with the language
      (`मेन रोड, सासवड, जि. पुणे`). The PIN stays in Latin digits, like the phone.
- [x] **Preload fonts per language.** Done by `scripts/preload-fonts.mjs`
      after the build; see README → "The language toggle".
- [ ] **Two Devanagari families cost 183 KB** (Noto Sans Devanagari 121 KB, Tiro
      62 KB) for Marathi visitors. Using Noto for both headings and body would
      save 62 KB. A design call, not an obvious win.
- [x] **Google Maps embed replaced with a facade** — a maroon panel with the
      address and a "See on map" button. No third-party request, no cookies,
      and `frame-src` is gone from the CSP.
- [x] **Text contrast over the hero.** Scrim raised from maroon/70 to /80 and
      the header's secondary ivory text from /70 to /80. Eyebrow now 4.7:1,
      "JEWELLERS" and the toggle 5.5:1 (were ~3.7:1). The redesign later replaced the flat scrim
      with a solid maroon hero; README → Design system keeps the rule that remains.
- [ ] **Rerun Lighthouse.** The README's numbers (performance 97, LCP 2.2 s)
      are from 30 Sep 2026, before the photographs; the hero image (216 KB) is
      now the likely LCP element. It also flagged the eyebrow, the language
      toggle and "JEWELLERS" in the header at ~3.7:1 against the old pink-maroon
      scrim. The hero text now sits on solid `#4a0e1b` (gold on it is about 8:1,
      ivory about 13:1); confirm the header over the top of the photo on phones.

## Content and links — a strategy, not a code change

The SEO checklist's content and link items. None can be done by editing this
site without inventing things, so they are listed for whoever takes them on.

- **Keywords.** The page targets "jewellers Saswad", "gold jewellery Saswad",
  "bridal jewellery Pune" and "सराफ सासवड". Check real volumes (Search Console
  after a month of data is the free source) before writing anything new.
- **A page per collection / service** — gold, silver, bridal, gemstone rings,
  made-to-order, old-gold exchange if offered — is the only way this site can
  rank for more than its own name. Each needs real photographs and real detail.
  One page today means no cannibalisation, no thin pages, no orphans, and no
  need for breadcrumbs; that changes the moment a second page is added (add
  `BreadcrumbList` schema then).
- **FAQ.** Questions people actually ask a Saswad jeweller (hallmark and HUID,
  making charges, old-gold exchange, custom-order timelines) answered from the
  shop's real policies. Search Console's queries report will show which ones.
- **Links.** Local directories (Justdial, Sulekha, IndiaMART), the Saswad
  / Purandar pages that list shops, and the Instagram bio should all link to
  rajbhijewellers.com with the same name, address and phone.
- **Keep it fresh.** When something on the page changes, the sitemap's
  `lastmod` updates on the next deploy by itself.

## Known limitations, decided deliberately

- **One URL serves both languages.** Both are in the HTML and a CSS rule shows
  one. This keeps the toggle instant and means there is no second page to keep
  in sync, but it is weaker for search than separate `/` and `/mr/` routes,
  because a page mixing two languages muddies Google's language detection.
  Each Marathi fragment is marked `lang="mr"`, which helps, but is not a
  substitute for its own URL. If Devanagari search traffic ever matters
  commercially, the fix is `app/[lang]/page.tsx` with
  `generateStaticParams(["en","mr"])` and proper `hreflang`. Note that static
  export rules out server-side `Accept-Language` redirects, so the toggle would
  become a plain link between two URLs. Most customers arrive via Google
  Business Profile rather than web search, which is why this is not ranked
  higher.
- **No image optimisation.** A static export has no server to resize images, so
  photographs have to be compressed by hand before they are added (the ones in
  `public/images/` are WebP, 40–220 KB each).
