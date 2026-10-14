"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { HiArrowLeft, HiArrowRight, HiPause, HiPlay } from "react-icons/hi";
import { dawahMedia } from "@/config/media";

const photos = [
  dawahMedia.hero,
  dawahMedia.cities.fredrikstad[0],
  dawahMedia.cities.stavanger[0],
  dawahMedia.cities.tromso[0],
  dawahMedia.cities.trondheim[0],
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

const noSubscription = () => () => {};

export default function HeroPhotoSlideshow() {
  const t = useTranslations("heroSlideshow");
  const media = useTranslations("refreshMedia");
  const figure = useRef<HTMLElement>(null);
  const ready = useRef(new Set<number>());
  const requested = useRef(0);
  const swipe = useRef<{ id: number; x: number; y: number } | null>(null);
  const [active, setActive] = useState(0);
  const [mounted, setMounted] = useState([0]);
  const [autoPreference, setAutoPreference] = useState<boolean | null>(null);
  const [hovered, setHovered] = useState(false);
  const [pressed, setPressed] = useState(false);
  const [focused, setFocused] = useState(false);
  const [inView, setInView] = useState(false);
  const [instant, setInstant] = useState(false);
  const reducedMotion = useSyncExternalStore(subscribeMotion, () => window.matchMedia("(prefers-reduced-motion: reduce)").matches, () => true);
  const visible = useSyncExternalStore(subscribeVisibility, () => document.visibilityState === "visible", () => false);
  const enhanced = useSyncExternalStore(noSubscription, () => true, () => false);
  const autoEnabled = autoPreference ?? !reducedMotion;
  const rotating = autoEnabled && !hovered && !focused && inView && visible;

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting && entry.intersectionRatio >= .25), { threshold: [0, .25] });
    if (figure.current) observer.observe(figure.current);
    return () => observer.disconnect();
  }, []);

  const change = useCallback((direction: number, manual = false, keyboard = false) => {
    if (manual) setAutoPreference(false);
    setInstant(keyboard);
    const next = (requested.current + direction + photos.length) % photos.length;
    requested.current = next;
    setMounted(current => current.includes(next) ? current : [...current, next]);
    // Keep the current photograph visible until the next image has loaded.
    if (ready.current.has(next)) setActive(next);
  }, []);

  useEffect(() => {
    if (!rotating) return;
    const timer = window.setTimeout(() => change(1), 6000);
    return () => window.clearTimeout(timer);
  }, [active, rotating, change]);

  useEffect(() => {
    if (!inView || !visible) return;
    // Fetch one image ahead after the priority image has had time to load.
    const timer = window.setTimeout(() => {
      const next = (active + 1) % photos.length;
      setMounted(current => current.includes(next) ? current : [...current, next]);
    }, 1500);
    return () => window.clearTimeout(timer);
  }, [active, inView, visible]);

  const controlClass = "flex h-[44px] w-[44px] shrink-0 items-center justify-center rounded-full text-[var(--color-primary)] hover:bg-[var(--color-light)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-primary)] disabled:cursor-default";

  return (
    <figure
      ref={figure}
      className="min-w-0"
      aria-label={t("label")}
      aria-roledescription={t("carousel")}
      data-hero-slideshow
      onPointerEnter={event => { if (event.pointerType === "mouse") setHovered(true); }}
      onPointerLeave={event => { if (event.pointerType === "mouse") setHovered(false); }}
      onFocusCapture={() => setFocused(true)}
      onBlurCapture={event => { if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false); }}
    >
      <div
        className="hero-photo-frame relative aspect-[5/4] w-full cursor-default overflow-hidden rounded-lg bg-[var(--color-light)] md:aspect-auto md:h-[min(42vw,570px)]"
        data-photo-pressed={pressed || undefined}
        style={{ touchAction: "pan-y pinch-zoom" }}
        onPointerDown={event => {
          if (event.pointerType !== "touch" || !event.isPrimary || (event.target as HTMLElement).closest(".hero-photo-controls")) return;
          swipe.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
          setPressed(true);
          event.currentTarget.setPointerCapture(event.pointerId);
        }}
        onPointerMove={event => {
          const start = swipe.current;
          if (start?.id === event.pointerId && Math.hypot(event.clientX - start.x, event.clientY - start.y) >= 10) setPressed(false);
        }}
        onPointerUp={event => {
          const start = swipe.current;
          swipe.current = null;
          setPressed(false);
          if (!start || start.id !== event.pointerId) return;
          const dx = event.clientX - start.x;
          const dy = event.clientY - start.y;
          if (Math.abs(dx) >= 40 && Math.abs(dx) > Math.abs(dy) * 1.5) change(dx < 0 ? 1 : -1, true);
        }}
        onPointerCancel={() => { swipe.current = null; setPressed(false); }}
        onLostPointerCapture={() => { swipe.current = null; setPressed(false); }}
      >
        {photos.map((photo, index) => mounted.includes(index) && (
          <div
            key={photo.id}
            aria-hidden={index !== active}
            className="absolute inset-0"
            style={{ opacity: index === active ? 1 : 0, zIndex: index === active ? 1 : 0, transition: reducedMotion || instant ? "none" : "opacity 300ms cubic-bezier(0.23, 1, 0.32, 1)" }}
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
                if (requested.current === index) setActive(index);
              }}
            />
          </div>
        ))}
        <div className="hero-photo-controls absolute bottom-3 right-3 z-10 flex gap-1 rounded-full border border-black/10 bg-white p-1 shadow-sm">
          <button type="button" disabled={!enhanced} onClick={event => change(-1, true, event.detail === 0)} aria-label={t("previousPhoto")} className={controlClass}><HiArrowLeft size={19} aria-hidden="true" /></button>
          <button type="button" disabled={!enhanced} onClick={() => setAutoPreference(!autoEnabled)} aria-label={autoEnabled ? t("pause") : t("play")} className={controlClass}>{autoEnabled ? <HiPause size={20} aria-hidden="true" /> : <HiPlay size={20} aria-hidden="true" />}</button>
          <button type="button" disabled={!enhanced} onClick={event => change(1, true, event.detail === 0)} aria-label={t("nextPhoto")} className={controlClass}><HiArrowRight size={19} aria-hidden="true" /></button>
        </div>
      </div>
      <figcaption className="mt-3 flex items-start justify-between gap-4 text-sm leading-relaxed text-[var(--color-gray)]">
        <div className="grid min-w-0" aria-live={autoEnabled ? "off" : "polite"} aria-atomic="true">
          {photos.map((photo, index) => <p key={photo.id} aria-hidden={index !== active} className="[grid-area:1/1]" style={{ opacity: index === active ? 1 : 0 }}>{media(photo.captionKey)}</p>)}
        </div>
        <span className="shrink-0 tabular-nums" aria-label={t("counter", { current: active + 1, total: photos.length })}>{active + 1} / {photos.length}</span>
      </figcaption>
    </figure>
  );
}
