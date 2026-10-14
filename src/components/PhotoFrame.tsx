"use client";

import { useRef, useState, type ReactNode } from "react";

/** Decorative photo feedback without changing touch scrolling or semantics. */
export default function PhotoFrame({ children, className = "" }: { children: ReactNode; className?: string }) {
  const touch = useRef<{ id: number; x: number; y: number } | null>(null);
  const [pressed, setPressed] = useState(false);
  const clearPress = () => { touch.current = null; setPressed(false); };

  return <div
    className={`photo-frame ${className}`}
    data-photo-pressed={pressed || undefined}
    onPointerDown={event => {
      if (event.pointerType !== "touch" || !event.isPrimary) return;
      touch.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
      setPressed(true);
    }}
    onPointerMove={event => {
      const start = touch.current;
      if (start?.id === event.pointerId && Math.hypot(event.clientX - start.x, event.clientY - start.y) >= 10) clearPress();
    }}
    onPointerUp={clearPress}
    onPointerCancel={clearPress}
    onPointerLeave={clearPress}
    onLostPointerCapture={clearPress}
  >{children}</div>;
}
