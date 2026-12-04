import type { ComponentPropsWithoutRef, ReactNode } from "react";
import type { Lang } from "@/lib/content";

type Variant = "primary" | "outline" | "quiet" | "gold";
type Size = "md" | "sm";

const base =
  "inline-flex items-center justify-center gap-2 whitespace-nowrap font-body " +
  "text-[0.8125rem] tracking-[0.08em] uppercase transition-colors duration-200 " +
  "border";

const variants: Record<Variant, string> = {
  primary:
    "bg-maroon text-ivory border-maroon hover:bg-maroon-deep hover:border-maroon-deep",
  outline:
    "bg-transparent text-maroon border-maroon/40 hover:border-maroon hover:bg-maroon hover:text-ivory",
  quiet:
    "bg-transparent text-ivory border-ivory/45 hover:bg-ivory hover:text-maroon hover:border-ivory",
  /** The main action on maroon, where a maroon button would vanish. */
  gold:
    "bg-gold-bright text-maroon-deep border-gold-bright hover:bg-gold-soft hover:border-gold-soft",
};

const sizes: Record<Size, string> = {
  md: "h-12 px-8",
  sm: "h-10 px-6 text-[0.75rem]",
};

/** Marathi is not an uppercase script — drop the caps and tight tracking. */
const devanagari = "mr:normal-case mr:tracking-[0.02em] mr:text-[0.875rem]";

type ButtonProps = {
  variant?: Variant;
  size?: Size;
  children: ReactNode;
  className?: string;
  /** Required: an <a> without an href is not focusable or keyboard-operable. */
  href: string;
  /** Set when the href itself differs by language, e.g. a translated WhatsApp message. */
  "data-lang-for"?: Lang;
} & Omit<ComponentPropsWithoutRef<"a">, "className" | "href">;

/** Every call to action on the site renders through this one component. */
export function Button({
  variant = "primary",
  size = "md",
  className = "",
  children,
  ...rest
}: ButtonProps) {
  return (
    <a
      className={`${base} ${variants[variant]} ${sizes[size]} ${devanagari} ${className}`}
      lang={rest["data-lang-for"]}
      {...rest}
    >
      {children}
    </a>
  );
}
