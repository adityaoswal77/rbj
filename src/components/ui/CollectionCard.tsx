import type { ReactNode } from "react";
import Image from "next/image";
import { Placeholder } from "./Placeholder";

type CollectionCardProps = {
  title: ReactNode;
  description: ReactNode;
  imageLabel: string;
  /** Path under public/, 4:3. Without one the card shows a maroon stand-in. */
  image?: string;
};

/** One collection tile: photograph, title, single line of description. */
export function CollectionCard({ title, description, imageLabel, image }: CollectionCardProps) {
  return (
    <article className="group flex flex-col">
      <div className="overflow-hidden">
        {image ? (
          <div className="relative aspect-[4/3] w-full bg-maroon">
            <Image
              src={image}
              alt=""
              fill
              sizes="(min-width: 768px) 50vw, 100vw"
              className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.02]"
            />
          </div>
        ) : (
          <Placeholder
            label={imageLabel}
            aspect="aspect-[4/3]"
            tone="brand"
            compact
            className="transition-transform duration-500 ease-out group-hover:scale-[1.02]"
          />
        )}
      </div>
      <h3 className="mt-6 font-display text-2xl leading-snug font-normal text-maroon md:text-[1.75rem]">
        {title}
      </h3>
      <p className="mt-3 max-w-[44ch] text-[0.9375rem] leading-relaxed text-charcoal-soft">
        {description}
      </p>
    </article>
  );
}
