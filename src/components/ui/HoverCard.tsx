import type { CSSProperties, ReactNode } from "react";

type Tone = "neutral" | "gold" | "deep";

interface HoverCardProps {
  children: ReactNode;
  className?: string;
  tone?: Tone;
  /**
   * Vertical lift on a fine-pointer hover, in pixels.
   */
  lift?: number;
  /** When false, the card stays static (used inside contexts that already animate). */
  hover?: boolean;
}

/** Shared CSS feedback keeps cards visible before hydration and still on touch. */
export default function HoverCard({
  children,
  className = "",
  tone = "neutral",
  lift = 3,
  hover = true,
}: HoverCardProps) {
  return (
    <div
      className={`${hover ? "motion-card " : ""}${className}`.trim()}
      data-card-tone={tone}
      style={hover ? { "--motion-card-lift": `${-lift}px` } as CSSProperties : undefined}
    >
      {children}
    </div>
  );
}
