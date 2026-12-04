import Image from "next/image";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Section";
import { WhatsAppIcon } from "@/components/ui/Icons";
import { T, en, mr } from "@/components/T";
import { brand } from "@/lib/brand";
import { site, whatsappHref } from "@/lib/site";

/**
 * Maroon and gold, after the shop's brand graphic. The photograph takes the top
 * of the screen on phones and the right half from md up, and melts into the
 * maroon so the type always sits on solid colour.
 */
export function Hero() {
  return (
    <section
      id="top"
      className="relative flex min-h-[92svh] items-end overflow-hidden bg-maroon bg-linen md:min-h-[88vh] md:items-center"
    >
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-[60%] md:inset-y-0 md:left-auto md:h-full md:w-[54%]"
      >
        <Image
          src="/images/hero.webp"
          alt=""
          fill
          sizes="(min-width: 768px) 54vw, 100vw"
          loading="eager"
          fetchPriority="high"
          className="object-cover object-[50%_35%]"
        />
        <div className="absolute inset-0 bg-linear-to-b from-maroon/0 via-maroon/50 via-55% to-maroon md:bg-linear-to-r md:from-maroon md:via-maroon/30 md:via-35% md:to-maroon/0" />
      </div>
      {/* Keeps the transparent header legible over the bright top of the photo. */}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-36 bg-linear-to-b from-maroon-deep/80 to-transparent"
      />

      <Container className="relative pb-20 pt-36 md:py-40">
        <div className="max-w-[40rem]">
          <span className="eyebrow text-gold-soft">
            <T en={en.hero.eyebrow} mr={mr.hero.eyebrow} />
          </span>
          {/* The gold sheen is painted only inside this box, so anything that
              pokes out of it disappears. Devanagari vowel signs (ी, े, the reph)
              rise well above the letters: give Marathi room above, and a looser
              line so a wrapped second line keeps its signs too. */}
          <h1 className="text-gold-sheen mt-6 font-display text-[3rem] leading-[1.05] font-normal tracking-[-0.01em] sm:text-[4rem] md:text-[5rem] mr:mt-3 mr:pt-[0.3em] mr:pb-[0.1em] mr:leading-[1.3]">
            <T en={en.hero.title} mr={mr.hero.title} />
          </h1>
          <p
            lang="en"
            className="mt-6 flex items-center gap-4 font-display text-[1.5rem] leading-none tracking-[0.04em] text-gold-bright md:text-[1.875rem]"
          >
            <span aria-hidden="true" className="h-px w-8 bg-gold-bright/60 md:w-12" />
            {brand.tagline}
            <span aria-hidden="true" className="h-px w-8 bg-gold-bright/60 md:w-12" />
          </p>
          <p className="mt-8 max-w-[34ch] font-display text-xl leading-relaxed font-light text-ivory/85 md:text-2xl">
            <T en={en.hero.tagline} mr={mr.hero.tagline} />
          </p>
          <div className="mt-10 flex flex-col gap-4 sm:flex-row sm:items-center">
            <Button href={site.mapLink} target="_blank" rel="noopener noreferrer" variant="gold">
              <T en={en.cta.visitStore} mr={mr.cta.visitStore} />
            </Button>
            {/* Two links, because the pre-filled message differs by language. */}
            <Button
              data-lang-for="en"
              href={whatsappHref(en.cta.whatsappGeneral)}
              target="_blank"
              rel="noopener noreferrer"
              variant="quiet"
            >
              <WhatsAppIcon />
              {en.cta.whatsappUs}
            </Button>
            <Button
              data-lang-for="mr"
              href={whatsappHref(mr.cta.whatsappGeneral)}
              target="_blank"
              rel="noopener noreferrer"
              variant="quiet"
            >
              <WhatsAppIcon />
              {mr.cta.whatsappUs}
            </Button>
          </div>
        </div>
      </Container>
    </section>
  );
}
