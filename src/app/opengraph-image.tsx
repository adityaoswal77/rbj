import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { brand } from "@/lib/brand";
import { content } from "@/lib/content";
import { site } from "@/lib/site";

/**
 * The picture WhatsApp, Facebook and X show when someone shares the link.
 * Rendered to a PNG at build time — nothing runs on a server.
 *
 * Typographic on purpose, in the maroon and gold of the brand graphic. A
 * photograph would be nicer, but this renderer only writes PNG and a photo
 * pushes the file past 1 MB, while WhatsApp is widely reported to skip
 * preview images over about 300 KB. A photographic card has to be a
 * compressed `opengraph-image.jpg` instead (and then the URL gains its
 * extension: update `image` in layout.tsx's `jsonLd` and drop the
 * `/opengraph-image` Content-Type rule in public/_headers).
 */

const { hero } = content.en;

// `output: "export"` refuses to build this route without it.
export const dynamic = "force-static";

export const alt = `${site.name} — ${brand.tagline}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// OFL-licensed Cormorant, from @fontsource because the image renderer reads
// .woff but not the .woff2 that next/font downloads.
const fontDir = join(process.cwd(), "node_modules/@fontsource/cormorant-garamond/files");
const light = readFile(join(fontDir, "cormorant-garamond-latin-300-normal.woff"));
const medium = readFile(join(fontDir, "cormorant-garamond-latin-500-normal.woff"));

const ivory = "#faf7f2";
const maroon = "#4a0e1b";
const goldBright = "#d9b25f";
const goldSoft = "#d8c4a4";

export default async function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          background: maroon,
          padding: 28,
          fontFamily: "Cormorant",
        }}
      >
        <div
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            border: `1px solid ${goldBright}66`,
          }}
        >
          <div
            style={{
              fontSize: 24,
              fontWeight: 500,
              letterSpacing: "0.24em",
              textTransform: "uppercase",
              color: goldSoft,
            }}
          >
            {hero.eyebrow}
          </div>
          <div
            style={{
              marginTop: 26,
              fontSize: 136,
              fontWeight: 500,
              lineHeight: 1,
              letterSpacing: "0.04em",
              textTransform: "uppercase",
              color: goldBright,
            }}
          >
            {brand.mark.en}
          </div>
          <div style={{ marginTop: 14, display: "flex", alignItems: "center" }}>
            <div style={{ width: 120, height: 2, background: `${goldBright}aa` }} />
            <div
              style={{
                margin: "0 24px",
                fontSize: 34,
                fontWeight: 500,
                letterSpacing: "0.3em",
                textTransform: "uppercase",
                color: goldBright,
              }}
            >
              {brand.sub.en}
            </div>
            <div style={{ width: 120, height: 2, background: `${goldBright}aa` }} />
          </div>
          <div style={{ marginTop: 30, fontSize: 50, fontWeight: 500, color: ivory }}>
            {brand.tagline}
          </div>
          <div style={{ marginTop: 26, fontSize: 30, fontWeight: 300, color: `${ivory}bb` }}>
            {`${hero.tagline} · Est. ${site.establishedYear}`}
          </div>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Cormorant", data: await light, weight: 300, style: "normal" },
        { name: "Cormorant", data: await medium, weight: 500, style: "normal" },
      ],
    },
  );
}
