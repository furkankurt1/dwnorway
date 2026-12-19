"use client";

import { useEffect, useState } from "react";

type Props = {
  /** Fixed opening, e.g. "Utforsk islam.\nFinn " (newlines respected). */
  lead: string;
  /** Endings typed after the lead, one at a time. The first renders on the server. */
  words: string[];
  /** Full sentence for screen readers and search engines. */
  label: string;
  className?: string;
};

const TYPE_MS = 75;
const DELETE_MS = 38;
const HOLD_MS = 2400;
const GAP_MS = 350;

/**
 * Types an ending, holds it, deletes it letter by letter and types the next.
 * The visible animation is aria-hidden; `label` carries the real heading text.
 * A hidden copy of the longest ending reserves the height, so the layout never jumps.
 */
export default function TypewriterHeadline({ lead, words, label, className = "" }: Props) {
  const [wordIndex, setWordIndex] = useState(0);
  const [length, setLength] = useState(words[0]?.length ?? 0);
  const [deleting, setDeleting] = useState(false);
  const [animate, setAnimate] = useState(false);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setAnimate(!query.matches && words.length > 1);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, [words.length]);

  useEffect(() => {
    if (!animate) return;
    const word = words[wordIndex];
    let delay: number;
    let step: () => void;
    if (!deleting && length === word.length) {
      delay = HOLD_MS;
      step = () => setDeleting(true);
    } else if (deleting && length === 0) {
      delay = GAP_MS;
      step = () => { setDeleting(false); setWordIndex((wordIndex + 1) % words.length); };
    } else {
      delay = deleting ? DELETE_MS : TYPE_MS;
      step = () => setLength(length + (deleting ? -1 : 1));
    }
    const timer = window.setTimeout(() => {
      // Pause quietly in background tabs; resume where it left off.
      if (document.hidden) { setTick((value) => value + 1); return; }
      step();
    }, delay);
    return () => window.clearTimeout(timer);
  }, [animate, deleting, length, wordIndex, words, tick]);

  const longest = words.reduce((a, b) => (b.length > a.length ? b : a), "");
  const typed = (words[wordIndex] ?? "").slice(0, length);

  return (
    <h1 className={className}>
      <span className="sr-only">{label}</span>
      <span aria-hidden="true" className="grid whitespace-pre-line">
        <span className="invisible [grid-area:1/1]">{lead}{longest}</span>
        <span className="[grid-area:1/1]">
          {lead}
          <span className="text-[var(--color-gold)]">{typed}</span>
          {animate && <span className="typewriter-caret" />}
        </span>
      </span>
    </h1>
  );
}
