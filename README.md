# Rajbhi Jewellers

Single-page brand site for Rajbhi Jewellers — a family-run jewellery shop in
Saswad, Dist. Pune, trading since 1968.

Online presence only: no cart, no prices, no checkout. The page exists to build
trust and send people to the shop or to WhatsApp.

**Live:** rajbhijewellers.com · **Hosting:** Cloudflare Workers (static assets)

## Stack

| | |
| --- | --- |
| Framework | Next.js 16, App Router, `output: "export"` |
| Styling | Tailwind CSS v4 (`@theme` tokens in `globals.css`) |
| Type | Cormorant Garamond + Inter · Tiro Devanagari Marathi + Noto Sans Devanagari |
| Hosting | Cloudflare Workers Static Assets |
| Runtime dependencies | none beyond React and Next (`@fontsource/cormorant-garamond` is build-time only, for the share image) |

The whole site builds to plain HTML, CSS and JS. Nothing runs on a server.

## Quick start

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # static export into ./out
npm run preview    # build, then serve through Cloudflare's local runtime
npm run deploy     # build, then push live
```

## Where things are

```
src/
  app/
    layout.tsx        fonts, metadata, JSON-LD, pre-paint language script
    page.tsx          section order, nothing else
    not-found.tsx     the 404 page, in both languages
    opengraph-image.tsx  the picture shown when the link is shared
    sitemap.ts        the one URL, dated at build time
    index.md/route.ts the home page as Markdown, for agents (served by worker/index.js)
    globals.css       palette, type and spacing tokens
  components/
    Header.tsx        sticky nav, language toggle, mobile menu
    T.tsx             <T en mr> and <Only lang> — render both languages
    sections/         one file per section of the page
    ui/               Button, SectionHeading, CollectionCard, Placeholder, Section,
                      LanguageToggle, Logo, Icons
  lib/
    site.ts           every real-world detail — phone, address, links, map pin
    content.ts        every word on the page, English and Marathi
    brand.ts          the wordmark and the Elite Gold Craft tagline (safe for client code)
    lang-store.ts     reads and writes <html data-lang>
scripts/
  preload-fonts.mjs   after the build: preloads the fonts for the saved language
public/
  _headers            security, cache and search-engine headers (see DEPLOY.md)
  images/             the shop's photographs, compressed WebP (see CONTENT.md)
```

Two rules keep it easy to maintain:

1. **No text is hard-coded in a component.** It all comes from `content.ts`.
2. **No contact detail appears twice.** It all comes from `site.ts`.

## Design system

Defined once in `src/app/globals.css` under `@theme`, and taken from the
shop's brand graphic (maroon and gold, tagline "Elite Gold Craft"):

- **Maroon** `#4A0E1B` primary and the hero · **Bright gold** `#D9B25F` for type
  and buttons *on maroon only* · **Antique gold** `#B08D57` accent, with
  `#7D643E` for gold text on ivory · **Ivory** `#FAF7F2` background ·
  **Charcoal** `#2B2B2B` text
- `bg-linen` (the graphic's fine woven texture, used with `bg-maroon`) and
  `text-gold-sheen` (the bevelled gold of its lettering, used on the hero title)
- Spacing on an 8px grid throughout; sections are 80px tall on mobile, 128px from
  `md` up, via the `<Section>` component
- Reusable pieces: `Button` (primary / outline / quiet / gold), `SectionHeading`,
  `CollectionCard` (photo, or a maroon stand-in with a gold gem when a
  collection has none), `Placeholder`, `Section` + `Container`
- **Text over the hero** sits on solid maroon (`#4A0E1B`), and the transparent
  header on a `maroon-deep/80` fade above the photo. Secondary light text stays
  at `ivory/80` or stronger: that keeps the gold eyebrow and the header text
  above AA (4.5:1) even over the bright top of the photograph. Don't drop either
  below `/80` without re-measuring.

One trap: `text-gold-sheen` paints its gradient only inside the element's box,
and anything that sticks out of the box is not painted at all. Devanagari vowel
signs (ी, े, the reph) rise well above the letters, so the hero title gives
Marathi extra top padding and a looser line height (`mr:` classes in
`Hero.tsx`). If the title's font, size or line height changes, check the
Marathi title for clipped tops.

## The language toggle

The header switches between English and मराठी. **Both languages are rendered into
the static HTML**; a CSS rule shows one and hides the other, keyed off a
`data-lang` attribute on `<html>`:

```css
html[data-lang="en"] [data-lang-for="mr"],
html[data-lang="mr"] [data-lang-for="en"] { display: none; }
```

Three things follow from that, and they are the reason it is built this way:

- **The switch is instant and happens before first paint.** A small inline script
  in `<head>` reads the saved choice and sets `data-lang` before anything is
  drawn, so a returning Marathi visitor sees Marathi immediately — verified with
  JavaScript entirely disabled.
- **The page needs no JavaScript to be correct.** Because switching is pure CSS,
  every section is a Server Component. `Header` and `LanguageToggle` are the only
  client components, and they exist for the sticky-scroll state and the toggle
  click — not for the copy.
- **The Marathi copy is in the HTML**, so it can be read by search engines and by
  anyone whose JavaScript fails.

Setting `data-lang` also swaps the type system: `globals.css` redefines
`--font-display` and `--font-body` under `html[data-lang="mr"]`, moving headings
from Cormorant Garamond to Tiro Devanagari Marathi and body text from Inter to
Noto Sans Devanagari, and dropping the uppercase and wide letter-spacing that
Devanagari should not have.

The fonts are preloaded per language too. Next can only emit a fixed set of
preload tags, so all four fonts are `preload: false` and `scripts/preload-fonts.mjs`
runs after `next build`: it reads the hashed font URLs from the built CSS and puts
a small script straight after `<meta charset>` that preloads the English pair or
the Devanagari pair, depending on the saved language. A returning Marathi visitor
no longer downloads the 84 KB of English fonts, and gets the Devanagari ones from
the first moment instead of after the stylesheet. If a Next upgrade changes the
output so the script cannot find a font, it fails the build rather than shipping
without preloads.

**Keeping it that way:** the dictionary in `content.ts` must never be imported by
a client component — that would pull every word on the site back into the
JavaScript bundle. `Header` receives the handful of strings it needs as props
from `page.tsx`, and the wordmark lives separately in `lib/brand.ts`.

### What it costs

| | before | after |
| --- | --- | --- |
| HTML (gzipped) | ~12 KB | 18.3 KB |
| JavaScript | 616 KB raw / 177 KB gzip | 576 KB raw / 169 KB gzip |
| Marathi in crawlable HTML | no | yes |
| Fonts preloaded, English visit | 6 | 2 |

The JavaScript barely moved, and that is worth understanding: the remaining
bundle is React plus the App Router runtime, which ships as long as *any* client
component exists. Removing it entirely would mean rewriting the sticky header and
the toggle in plain JavaScript and dropping React from the page — a different
project. What the refactor actually bought was the Marathi HTML and the
flash-free switch, not the bundle.

### The trade-off

One URL now serves two languages. That keeps the toggle instant and avoids a
second page to maintain, but it is weaker for search than separate `/` and `/mr/`
routes would be, because a page mixing two languages muddies Google's language
detection. If Marathi search traffic ever matters commercially, see `TODO.md`.
Each Marathi fragment carries `lang="mr"`, so crawlers at least know which text
is which.

## Search

What the site does for search engines, and where each piece lives:

| | |
| --- | --- |
| Title (58 chars) and description | `layout.tsx`, `metadata` |
| Canonical URL | `layout.tsx`, `alternates.canonical` |
| `JewelryStore` structured data — address, phone, map pin, Marathi name, slogan | `layout.tsx`, `jsonLd`; details from `site.ts` and `brand.ts` |
| Share image (WhatsApp, Facebook, X) | `opengraph-image.tsx`, a maroon-and-gold card rendered to PNG at build (45 KB) |
| robots.txt (with Content-Signal), sitemap.xml | `public/robots.txt`, `sitemap.ts` |
| 404 with `noindex` and a link home | `not-found.tsx` |
| `noindex` on the export's duplicate files | `public/_headers` |

Checked on 30 Sep 2026 against Lighthouse (mobile): performance 97, SEO 100,
LCP 2.2 s, CLS 0.005 — before the photographs went in, so worth rerunning.
What is left needs accounts or the shop's input (Search Console, Business
Profile, confirmed opening hours); see `TODO.md`.

## Documentation

| File | For |
| --- | --- |
| `CONTENT.md` | Changing text, details, hours, photographs and the brand colours |
| `DEPLOY.md` | Putting it live on Cloudflare, the custom domain and www redirect, and the WAF rule against scanners |
| `TODO.md` | What is still outstanding, and known limitations |
