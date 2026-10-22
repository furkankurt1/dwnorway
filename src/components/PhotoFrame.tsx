import type { ReactNode } from "react";

/** Fine-pointer photo feedback is CSS-only; touch scrolling stays native. */
export default function PhotoFrame({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`photo-frame ${className}`.trim()}>{children}</div>;
}
