"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { dawahMedia } from "@/config/media";

const photos = [
  dawahMedia.hero,
  dawahMedia.cities.fredrikstad[0],
  dawahMedia.cities.stavanger[0],
  dawahMedia.cities.tromso[0],
  dawahMedia.cities.trondheim[0],
  ...dawahMedia.heroExtra,
];

function subscribeMotion(callback: () => void) {
  const query = window.matchMedia("(prefers-reduced-motion: reduce)");
  query.addEventListener("change", callback);
  return () => query.removeEventListener("change", callback);
}

function subscribeVisibility(callback: () => void) {
  document.addEventListener("visibilitychange", callback);
  return () => document.removeEventListener("visibilitychange", callback);
}

export default function HeroPhotoSlideshow() {
  const t = useTranslations("heroSlideshow");
  const media = useTranslations("refreshMedia");
  const figure = useRef<HTMLElement>(null);
  const ready = useRef(new Set<number>());
  const requested = useRef(0);
  const swipe = useRef<{ id: number; x: number; y: number } | null>(null);
  const [active, setActive] = useState(0);
  // The outgoing photo stays fully visible underneath while the next one fades in,
  // so the crossfade never dips through the background.
  const [previous, setPrevious] = useState<number | null>(null);
  const show = useCallback((index: number) => {
    setActive((current) => { if (current !== index) setPrevious(current); return index; });
  }, []);
  const [requestedIndex, setRequestedIndex] = useState(0);
  const [mounted, setMounted] = useState([0]);
  const [inView, setInView] = useState(false);
  const reducedMotion = useSyncExternalStore(subscribeMotion, () => window.matchMedia("(prefers-reduced-motion: reduce)").matches, () => true);
  const visible = useSyncExternalStore(subscribeVisibility, () => document.visibilityState === "visible", () => false);
  const rotating = !reducedMotion && inView && visible;

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting && entry.intersectionRatio >= .25), { threshold: [0, .25] });
    if (figure.current) observer.observe(figure.current);
    return () => observer.disconnect();
  }, []);

  const change = useCallback((direction: number) => {
    const next = (requested.current + direction + photos.length) % photos.length;
    requested.current = next;
    setRequestedIndex(next);
    setMounted(current => current.includes(next) ? current : [...current, next]);
    // Keep the current photograph visible until the next image has loaded.
    if (ready.current.has(next)) show(next);
  }, [show]);

  useEffect(() => {
    if (!rotating) return;
    const timer = window.setTimeout(() => change(1), 6500);
    return () => window.clearTimeout(timer);
  }, [active, requestedIndex, rotating, change]);

  useEffect(() => {
    if (!inView || !visible) return;
    // Fetch one image ahead after the priority image has had time to load.
    const timer = window.setTimeout(() => {
      const next = (active + 1) % photos.length;
      setMounted(current => current.includes(next) ? current : [...current, next]);
    }, 1500);
    return () => window.clearTimeout(timer);
  }, [active, inView, visible]);

  return (
    <figure
      ref={figure}
      className="min-w-0"
      aria-label={t("label")}
      aria-roledescription={t("carousel")}
      data-hero-slideshow
    >
      <div
        className="hero-photo-frame relative aspect-[5/4] w-full cursor-default overflow-hidden rounded-lg bg-[var(--color-light)] md:aspect-auto md:h-[max(18rem,min(42vw,570px,calc(100svh-13rem)))]"
        style={{ touchAction: "pan-y pinch-zoom" }}
        onPointerDown={event => {
          if (event.pointerType !== "touch" || !event.isPrimary) return;
          swipe.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
          event.currentTarget.setPointerCapture(event.pointerId);
        }}
        onPointerUp={event => {
          const start = swipe.current;
          swipe.current = null;
          if (!start || start.id !== event.pointerId) return;
          const dx = event.clientX - start.x;
          const dy = event.clientY - start.y;
          if (Math.abs(dx) >= 40 && Math.abs(dx) > Math.abs(dy) * 1.5) change(dx < 0 ? 1 : -1);
        }}
        onPointerCancel={() => { swipe.current = null; }}
        onLostPointerCapture={() => { swipe.current = null; }}
      >
        {photos.map((photo, index) => mounted.includes(index) && (
          <div
            key={photo.id}
            aria-hidden={index !== active}
            className={`absolute inset-0 ${!reducedMotion && (index === active || index === previous) ? "hero-zoom" : ""}`}
            style={{
              opacity: index === active || index === previous ? 1 : 0,
              zIndex: index === active ? 2 : index === previous ? 1 : 0,
              transition: reducedMotion || index !== active ? "none" : "opacity 1400ms cubic-bezier(0.4, 0, 0.2, 1)",
            }}
          >
            <Image
              src={photo.src}
              alt={media(photo.altKey)}
              fill
              priority={index === 0}
              sizes="(max-width: 767px) 100vw, 50vw"
              className="hero-photo-image object-cover"
              style={{ objectPosition: photo.objectPosition }}
              onLoad={() => {
                ready.current.add(index);
                if (requested.current === index) show(index);
              }}
            />
          </div>
        ))}
      </div>
      <figcaption className="mt-3 flex items-start justify-between gap-4 text-sm leading-relaxed text-[var(--color-gray)]">
        <div className="grid min-w-0" aria-live="off" aria-atomic="true">
          {photos.map((photo, index) => <p key={photo.id} aria-hidden={index !== active} className="[grid-area:1/1]" style={{ opacity: index === active ? 1 : 0 }}>{media(photo.captionKey)}</p>)}
        </div>
        <span className="shrink-0 tabular-nums" aria-label={t("counter", { current: active + 1, total: photos.length })}>{active + 1} / {photos.length}</span>
      </figcaption>
    </figure>
  );
}
