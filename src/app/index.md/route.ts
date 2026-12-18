import { content, type Lang } from "@/lib/content";
import { addressLines, phoneDisplay, site, telHref, whatsappHref } from "@/lib/site";

// `output: "export"` refuses to build this route without it.
export const dynamic = "force-static";

/**
 * The home page as Markdown, for agents that send `Accept: text/markdown`.
 * Built from the same dictionaries as the page, so the two cannot drift apart.
 * The static export writes it to out/index.md; worker/index.js serves it in
 * place of the HTML when the request asks for it. Browsers never see it.
 */
function render(lang: Lang): string {
  const c = content[lang];
  const lines: string[] = [];
  const push = (...l: string[]) => lines.push(...l, "");

  push(`# ${c.hero.title}`);
  push(`${c.hero.eyebrow} — ${c.hero.tagline}`);

  push(`## ${c.collections.title}`, c.collections.intro);
  push(...c.collections.items.map((i) => `- **${i.title}** — ${i.description}`));

  push(`## ${c.madeToOrder.title}`, c.madeToOrder.body);
  push(...c.madeToOrder.points.map((p) => `- ${p}`));

  push(`## ${c.about.title}`, c.about.body);
  push(...c.about.trust.map((t) => `- **${t.title}** — ${t.description}`));

  push(`## ${c.visit.title}`, c.visit.intro);
  push(
    `**${c.visit.labels.address}:** ${addressLines[lang].join(", ")}  `,
    `**${c.visit.labels.hours}:** ${c.visit.hours.join(" · ")}  `,
    `**${c.visit.labels.phone}:** [${phoneDisplay}](${telHref})  `,
    `**${c.visit.labels.whatsapp}:** [${phoneDisplay}](${whatsappHref(c.cta.whatsappGeneral)})  `,
    `[${c.cta.seeOnMap}](${site.mapLink}) · [${c.instagram.title}](${site.instagramUrl})`,
  );

  return lines.join("\n");
}

export function GET() {
  const body = [
    render("en"),
    "---",
    "",
    "## मराठी",
    "",
    render("mr").replace(/^# /m, "### "),
    "---",
    "",
    `Canonical page: ${site.url}/`,
    "",
  ].join("\n");

  return new Response(body, {
    headers: { "Content-Type": "text/markdown; charset=utf-8" },
  });
}
