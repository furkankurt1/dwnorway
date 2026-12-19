import type { ReactNode } from "react";

type Props = {
  eyebrow?: string;
  title: string;
  description?: string;
  children?: ReactNode;
  tone?: "light" | "dark";
  className?: string;
  id?: string;
  /** Optional photograph shown beside the text on large screens, below it on phones. */
  media?: ReactNode;
  /** Tighter spacing and a two-line intro on phones, for task pages like /donate. */
  compact?: boolean;
};

export default function PageIntro({ eyebrow, title, description, children, tone = "light", className = "", id, media, compact = false }: Props) {
  return (
    <section id={id} className={`page-intro ${compact ? "page-intro-compact" : ""} ${tone === "dark" ? "page-intro-dark lattice" : ""} ${className}`}>
      <div className={`site-container ${media ? "grid gap-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:items-center lg:gap-16" : ""}`}>
        <div className="min-w-0">
        {eyebrow && <p className="eyebrow mb-4">{eyebrow}</p>}
        <h1 className={`max-w-4xl font-normal leading-[1.04] ${compact ? "text-[clamp(2rem,4.6vw,3.5rem)]" : "text-[clamp(2.5rem,5.5vw,4.25rem)]"}`}>{title}</h1>
        {description && <p className={`speakable-intro intro-description max-w-[40rem] leading-relaxed ${compact ? "mt-3 line-clamp-2 text-base md:mt-5 md:line-clamp-none md:text-lg" : "mt-6 text-lg md:text-xl"}`}>{description}</p>}
        {children && <div className="mt-8">{children}</div>}
        </div>
        {media && <div className="min-w-0">{media}</div>}
      </div>
    </section>
  );
}
