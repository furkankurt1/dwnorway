"use client";

import { useEffect, useMemo, useRef } from "react";

type ImpactStatsProps = {
  stats: { value: number; label: string }[];
  locale: string;
  footnote: string;
};

const DURATION = 960;
const STAGGER = 60;
const ENTRY_THRESHOLD = 0.2;

/** Final values stay in the HTML; only an aria-hidden overlay counts up. */
export default function ImpactStats({ stats, locale, footnote }: ImpactStatsProps) {
  const grid = useRef<HTMLDivElement>(null);
  const formatter = useMemo(() => new Intl.NumberFormat(locale === "no" ? "nb-NO" : "en-GB"), [locale]);
  // A parent's unrelated render must not restart the animation.
  const valuesKey = JSON.stringify(stats.map(({ value }) => value));

  useEffect(() => {
    const element = grid.current;
    if (!element || typeof IntersectionObserver !== "function") return;

    const values = JSON.parse(valuesKey) as number[];
    const overlays = Array.from(element.querySelectorAll<HTMLSpanElement>("[data-stat-count]"));
    const finals = Array.from(element.querySelectorAll<HTMLSpanElement>("[data-stat-final]"));
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const totalDuration = DURATION + Math.max(0, values.length - 1) * STAGGER;
    let frame = 0;
    let elapsed = 0;
    let previousTime = 0;
    let running = false;
    let armed = true;
    let visible = false;
    let ratio = 0;

    function pause() {
      cancelAnimationFrame(frame);
      frame = 0;
      previousTime = 0;
    }

    function finish() {
      pause();
      running = false;
      finals.forEach((node) => { node.style.opacity = ""; });
      overlays.forEach((node) => { node.hidden = true; node.textContent = ""; });
    }

    function paint() {
      overlays.forEach((node, index) => {
        const progress = Math.max(0, Math.min(1, (elapsed - index * STAGGER) / DURATION));
        const eased = 1 - Math.pow(1 - progress, 3);
        const text = `${formatter.format(Math.floor(values[index] * eased))}+`;
        if (node.textContent !== text) node.textContent = text;
      });
    }

    function tick(now: number) {
      frame = 0;
      if (!running || document.hidden) return;
      if (preference.matches || !visible) { finish(); return; }
      if (previousTime) elapsed += now - previousTime;
      previousTime = now;
      if (elapsed >= totalDuration) { finish(); return; }
      paint();
      frame = requestAnimationFrame(tick);
    }

    function start() {
      if (!armed || preference.matches || document.hidden) return;
      armed = false;
      running = true;
      elapsed = 0;
      previousTime = 0;
      paint();
      // The original numbers retain their full width and remain accessible.
      finals.forEach((node) => { node.style.opacity = "0"; });
      overlays.forEach((node) => { node.hidden = false; });
      frame = requestAnimationFrame(tick);
    }

    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        ratio = entry.intersectionRatio;
        visible = entry.isIntersecting && ratio > 0;
        if (!visible) {
          finish();
          armed = true;
        } else if (preference.matches) {
          finish();
          armed = false;
        } else if (ratio >= ENTRY_THRESHOLD) {
          start();
        }
      }
    }, { threshold: [0, ENTRY_THRESHOLD] });

    function onPreferenceChange() {
      if (preference.matches) {
        finish();
        // Changing the setting in view must not suddenly restart the count.
        armed = !visible;
      }
    }

    function onVisibilityChange() {
      if (document.hidden) {
        pause();
      } else if (running && visible && !preference.matches) {
        frame = requestAnimationFrame(tick);
      } else if (visible && ratio >= ENTRY_THRESHOLD) {
        start();
      }
    }

    observer.observe(element);
    preference.addEventListener("change", onPreferenceChange);
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => {
      observer.disconnect();
      preference.removeEventListener("change", onPreferenceChange);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      finish();
    };
  }, [formatter, valuesKey]);

  return (
    <div ref={grid} data-impact-stats className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,max(10.5rem,calc(50%_-_.75rem))),1fr))] gap-x-6 gap-y-7 border-t border-[var(--color-border)] pt-6 lg:pt-0 lg:border-t-0">
      {stats.map((stat) => (
        <div key={stat.label} className="min-w-0 [container-type:inline-size]">
          <p className="display-heading text-[min(2.25rem,21cqi)] text-[var(--color-primary)]">
            <span className="relative inline-block whitespace-nowrap tabular-nums">
              <span data-stat-final>{formatter.format(stat.value)}+</span>
              <span data-stat-count aria-hidden="true" hidden className="absolute inset-0" />
            </span>
          </p>
          <p className="mt-2 max-w-48 text-sm leading-relaxed text-[var(--color-gray)]">{stat.label}</p>
        </div>
      ))}
      <p className="col-span-full text-xs text-[var(--color-gray)]">{footnote}</p>
    </div>
  );
}
