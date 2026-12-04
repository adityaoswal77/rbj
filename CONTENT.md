# Editing the site

Everything you are likely to want to change lives in two files. Neither needs
design or layout work — change the text, save, and the page follows.

## 1. Store details — `src/lib/site.ts`

Phone, WhatsApp, address, Instagram, map links, the year the shop opened. Change
it here once and it updates everywhere it appears: the header button, the hero
buttons, the Visit Us panel, the footer, and the data Google reads for search
results.

```ts
phone: "7057916999",          // digits only, no +91
whatsapp: "917057916999",     // with country code, no +
establishedYear: 1968,
```

The address is written in both languages, line by line — change the English and
the Marathi together:

```ts
line1: { en: "Main Rd, near Dalvi Hospital, Kumbharwada", mr: "मेन रोड" },
```

`geo` is the map pin Google reads from the structured data. It was copied from
the shop's Google listing; if the listing's pin ever moves, open `mapLink` in a
browser and copy the two numbers after `!3d` and `!4d` in the address bar.

`establishedYear` is the only place the age of the shop is written down. "Serving
Saswad for 58 years" is calculated from it, so it will still be right next year
without anyone touching it.

## 2. All the words — `src/lib/content.ts`

Two blocks: `const en` (English) and `const mr` (Marathi). They mirror each other
exactly. To change a line of text, find it in `en` and change the matching line in
`mr`.

```ts
tagline: "Trusted jewellers of Saswad",     // in the en block
tagline: "सासवडचे विश्वासू सराफ",              // the same line in the mr block
```

Opening hours are here rather than in `site.ts`, because they need writing out in
both languages:

```ts
hours: ["Monday – Saturday: 10:30 am – 8:30 pm", "Sunday: 10:30 am – 2:00 pm"],
hours: ["सोमवार – शनिवार: सकाळी १०:३० – रात्री ८:३०", "रविवार: सकाळी १०:३० – दुपारी २:००"],
```

Two things outside the page itself also read from here: the **share image**
(the picture WhatsApp shows when someone sends the link) uses `hero.eyebrow`
and `hero.tagline`, and the **404 page** uses the `notFound` block.

`{years}` inside the About text is replaced automatically with the number of years
the shop has been open. Leave it as `{years}` — don't type a number.

The Marathi is written in everyday spoken Marathi (आमचं, सोनं, दुकान), not
formal translation. Keep new lines in the same tone. Watch jewellery-trade words:
घडणावळ means *making charges*, so use घडवणूक or घडण for craftsmanship.

### Adding or removing a collection

The four collection cards come from the `items` list in the `collections` block.
Add or remove an entry in **both** `en` and `mr`, keeping the `id` the same in
each. The grid re-flows on its own.

## 3. Photographs and brand

The colours and the **Elite Gold Craft** tagline follow the shop's brand
graphic (maroon `#4a0e1b`, gold `#d9b25f`, in `app/globals.css`). The tagline
is written once, in `src/lib/brand.ts`, and shows in the hero, the footer, the
share image and the data Google reads.

Photographs live in `public/images/` as compressed WebP files, from the shop's
WhatsApp photos (21 Nov and 2 Dec 2026). On five, the supplier's logo and the
printed gram weights were removed. The Ram pendant was cut out of a worn shot
and set on a clean maroon backdrop; the ring tray is cropped from the Navratri
Day 6 poster. (A silver pendant cut-out was tried and dropped on 4 Dec 2026 —
polished silver photographed on a hand does not cut out cleanly. A silver piece
shot on a plain dark cloth would.)

| Where | File | Shape |
| --- | --- | --- |
| Hero (top of page) | `hero.webp` — `components/sections/Hero.tsx` | portrait; cropped to fit |
| Collection cards | `collection-gold.webp`, `pendant-ram.webp`, `collection-bridal.webp`, `collection-rings.webp` — `components/sections/Collections.tsx` (the `IMAGES` list, keyed by collection `id`) | 4:3, landscape |
| Made to order | `made-to-order.webp` — `components/sections/MadeToOrder.tsx` | 4:5, portrait |
| Instagram tiles (×6) | `insta-1.webp` … `insta-6.webp` — `components/sections/Instagram.tsx` | square |
| Visit Us | `visit-bangles.webp` — `components/sections/VisitUs.tsx` (a shopfront photograph can replace it) | 4:3, landscape |

To swap a photograph, replace the file in `public/images/` with one of the same
shape and name, or point the component at the new file. A collection card with
no entry in `IMAGES` falls back to a maroon panel with a gold gem.

The map under Visit Us is a maroon panel with the address and a See on map
button, not a picture: tapping it opens the Google listing.

The share image (what WhatsApp shows for a link) is drawn from text by
`app/opengraph-image.tsx`. It stays typographic on purpose: a photograph would
make the file too large for WhatsApp's link previews (see the note in that file).

Because the site is exported as plain files, there is no image optimiser running
on the server — **resize and compress photographs before adding them**. Aim for
under 300 KB each. Anything straight off a phone camera will be several megabytes
and will make the page slow on mobile data.

The placeholders are marked `aria-hidden`, because each one sits beside text that
already says what it is — the grey box next to "Gold Jewellery" adds nothing for
someone using a screen reader. Real photographs should keep `alt=""` for the same
reason, unless a particular photograph carries information the copy does not.

After adding the hero photograph, run Lighthouse on the page. The text over it
must stay at 4.5:1 or above. If a bright photo pushes it below, raise the scrim in
`Hero.tsx` (`bg-maroon/80`) rather than changing the text colours.

## 4. One rule for developers

`src/lib/content.ts` must never be imported by a file that starts with
`"use client"`. Both languages are rendered into the HTML and swapped with CSS,
which is what keeps the page fast; importing the dictionary into client code
would pull every word on the site back into the JavaScript bundle and undo that.

If a client component needs a word, pass it in as a prop from `page.tsx`, the way
the header does.

## 5. Seeing your changes

```bash
npm run dev
```

Then open http://localhost:3000. The page reloads as you save.

When it looks right, see `DEPLOY.md` to put it live.
