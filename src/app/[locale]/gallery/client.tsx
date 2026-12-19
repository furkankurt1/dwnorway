"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { HiX, HiChevronLeft, HiChevronRight, HiArrowsExpand } from "react-icons/hi";
import Breadcrumb from "@/components/Breadcrumb";
import VideoStories from "@/components/VideoStories";
import { galleryGroups, galleryPhotos } from "@/config/media";

export default function GalleryPage() {
  const t = useTranslations("gallery");
  const nav = useTranslations("nav");
  const media = useTranslations("refreshMedia");
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLButtonElement>(null);
  const isOpen = activeIndex !== null;
  const active = activeIndex === null ? null : galleryPhotos[activeIndex];

  // Native modal provides focus containment and makes the underlying page
  // inert. Restore the opening control and the existing scroll style.
  useEffect(() => {
    const element = dialog.current;
    if (!isOpen || !element) return;
    const trigger = opener.current;
    const overflow = document.body.style.overflow;
    element.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      element.close();
      document.body.style.overflow = overflow;
      trigger?.focus({ preventScroll: true });
    };
  }, [isOpen]);

  const move = (direction: number) => setActiveIndex((index) => index === null ? null : (index + direction + galleryPhotos.length) % galleryPhotos.length);

  const handleDialogKeyDown = (event: KeyboardEvent<HTMLDialogElement>) => {
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      move(event.key === "ArrowLeft" ? -1 : 1);
    }
    if (event.key === "Tab") {
      const controls = Array.from(event.currentTarget.querySelectorAll<HTMLButtonElement>("button"));
      const first = controls[0];
      const last = controls[controls.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last?.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first?.focus();
      }
    }
  };

  return (
    <>
      <Breadcrumb items={[{ label: nav("gallery") }]} />
      <section className="bg-[var(--color-surface)] px-5 py-12 sm:px-8 md:py-16">
        <div className="mx-auto max-w-6xl">
          <p className="mb-4 text-sm font-semibold text-[var(--color-gold-text)]">{media("galleryEyebrow")}</p>
          <h1 className="max-w-3xl text-[clamp(2.5rem,5.5vw,4.25rem)] font-normal leading-[1.04] text-[var(--color-primary)]">{t("title")}</h1>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-[var(--color-gray)]">{media("galleryIntro")}</p>
          <nav aria-label={media("galleryNavigation")} className="-mx-5 mt-8 flex gap-2 overflow-x-auto overscroll-x-contain px-5 pb-2 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0">
            {galleryGroups.map((group) => <a key={group.key} href={`#${group.key}`} className="inline-flex min-h-[44px] max-w-full shrink-0 items-center whitespace-nowrap rounded-full border border-[var(--color-primary)]/20 bg-white px-4 py-2.5 text-sm font-medium text-[var(--color-primary)] transition-colors hover:bg-[var(--color-primary)] hover:text-white">{media(`groups.${group.key}`)}</a>)}
          </nav>
        </div>
      </section>
      <div className="mx-auto max-w-6xl space-y-14 px-5 py-12 sm:px-8 md:space-y-20 md:py-16">
        {galleryGroups.map((group) => (
          <section key={group.key} id={group.key} className="scroll-mt-28" aria-labelledby={`heading-${group.key}`}>
            <div className="mb-6 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-[var(--color-primary)]/15 pb-4">
              <h2 id={`heading-${group.key}`} className="min-w-0 max-w-full [overflow-wrap:anywhere] text-2xl font-medium text-[var(--color-dark)] md:text-3xl">{media(`groups.${group.key}`)}</h2>
              <span className="max-w-full text-sm text-[var(--color-gray)]">{media("photoCount", { count: group.photos.length })}</span>
            </div>
            <div className="grid grid-cols-2 gap-x-4 gap-y-7 sm:gap-6 lg:grid-cols-3">
              {group.photos.map((photo) => (
                <figure key={photo.id}>
                  <button type="button" onClick={(event) => { opener.current = event.currentTarget; setActiveIndex(galleryPhotos.findIndex((item) => item.id === photo.id)); }} className="photo-action photo-frame relative block aspect-[3/4] w-full overflow-hidden rounded-xl bg-[var(--color-light)] text-left" aria-label={media("openPhoto", { caption: media(photo.captionKey) })}>
                    <Image src={photo.src} alt={media(photo.altKey)} fill sizes="(max-width: 1024px) 50vw, 33vw" priority={photo.id === galleryPhotos[0].id} className="photo-image object-cover" style={{ objectPosition: photo.objectPosition }} />
                    <span className="absolute bottom-3 right-3 flex h-9 w-9 items-center justify-center rounded-full bg-white/95 text-[var(--color-primary)] shadow-sm" aria-hidden="true"><HiArrowsExpand size={18} /></span>
                  </button>
                  <figcaption className="mt-3 text-sm leading-relaxed text-[var(--color-gray)]">{media(photo.captionKey)}</figcaption>
                </figure>
              ))}
            </div>
          </section>
        ))}
      </div>
      <dialog ref={dialog} aria-labelledby="gallery-photo-caption" className="fixed inset-0 m-auto h-dvh max-h-none w-screen max-w-none border-0 bg-[var(--color-deep)] p-0 text-white backdrop:bg-black/80 open:flex open:flex-col" onCancel={(event) => { event.preventDefault(); setActiveIndex(null); }} onClick={(event) => { if (event.target === event.currentTarget) setActiveIndex(null); }} onKeyDown={handleDialogKeyDown}>
        <div className="flex shrink-0 items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <span className="text-sm text-white/80" aria-live="polite">{media("photoPosition", { current: (activeIndex ?? 0) + 1, total: galleryPhotos.length })}</span>
          <button type="button" onClick={() => setActiveIndex(null)} aria-label={t("close")} className="flex h-12 w-12 items-center justify-center rounded-full hover:bg-white/15"><HiX size={26} aria-hidden="true" /></button>
        </div>
        {active && <>
          <div className="relative min-h-0 flex-1 px-4 sm:px-16"><Image src={active.src} alt={media(active.altKey)} fill sizes="100vw" className="object-contain" /></div>
          <div className="mx-auto grid w-full max-w-5xl shrink-0 grid-cols-[48px_1fr_48px] items-center gap-3 px-4 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:gap-6 sm:px-6">
            <button type="button" onClick={() => move(-1)} aria-label={media("previous")} className="flex h-12 w-12 items-center justify-center rounded-full border border-white/30 hover:bg-white/15"><HiChevronLeft size={28} aria-hidden="true" /></button>
            <p id="gallery-photo-caption" className="text-center text-sm leading-relaxed sm:text-base" aria-live="polite">{media(active.captionKey)}</p>
            <button type="button" onClick={() => move(1)} aria-label={media("next")} className="flex h-12 w-12 items-center justify-center rounded-full border border-white/30 hover:bg-white/15"><HiChevronRight size={28} aria-hidden="true" /></button>
          </div>
        </>}
      </dialog>
      <VideoStories />
    </>
  );
}
