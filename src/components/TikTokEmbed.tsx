"use client";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { FaPlay } from "react-icons/fa";
import { HiX } from "react-icons/hi";
import type { DawahVideo } from "@/config/videos";

export default function TikTokEmbed({ video, title, description }: { video: DawahVideo; title: string; description: string }) {
  const t = useTranslations("mobileMedia");
  const [open, setOpen] = useState(false);
  const [animate, setAnimate] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const close = useRef<HTMLButtonElement>(null);
  const external = useRef<HTMLAnchorElement>(null);
  const player = useRef<HTMLIFrameElement>(null);
  useEffect(() => {
    if (!open || !dialog.current) return;
    const element = dialog.current;
    const opener = trigger.current;
    const previous = document.body.style.overflow;
    element.showModal();
    document.body.style.overflow = "hidden";
    close.current?.focus();
    const keepFocus = (event: FocusEvent) => {
      if (event.target instanceof Node && !element.contains(event.target)) close.current?.focus({ preventScroll: true });
    };
    document.addEventListener("focusin", keepFocus);
    return () => {
      document.removeEventListener("focusin", keepFocus);
      element.close();
      document.body.style.overflow = previous;
      opener?.focus({ preventScroll: true });
    };
  }, [open]);
  function keydown(event: KeyboardEvent<HTMLDialogElement>) {
    if (event.key !== "Tab") return;
    const controls = [close.current, player.current, external.current].filter((node): node is HTMLButtonElement | HTMLIFrameElement | HTMLAnchorElement => node !== null);
    const current = controls.findIndex(node => node === document.activeElement);
    event.preventDefault();
    controls[(current + (event.shiftKey ? -1 : 1) + controls.length) % controls.length]?.focus();
  }
  return <>
    <button ref={trigger} type="button" onClick={event => { setAnimate(event.detail > 0); setOpen(true); }} aria-haspopup="dialog" aria-label={t("playVideo", { title })} className="video-preview relative block aspect-[3/4] w-full overflow-hidden rounded-lg bg-[var(--color-light)]">
      <Image src={video.thumbnail} alt="" aria-hidden="true" fill sizes="(max-width: 1023px) 260px, 240px" className="video-preview-image object-cover object-center" />
      <span className="video-preview-play absolute bottom-3 right-3 flex h-[48px] w-[48px] items-center justify-center rounded-full bg-white text-[var(--color-primary)] shadow-sm"><FaPlay size={16} aria-hidden="true" /></span>
    </button>
    <h3 className="mt-4 min-w-0 text-base font-semibold leading-snug text-[var(--color-primary)]">{title}</h3>
    <p className="mt-2 min-w-0 text-sm leading-relaxed text-[var(--color-gray)]">{description}</p>
    <a href={video.url} target="_blank" rel="noopener noreferrer" className="text-link mt-1 min-h-11 self-start text-sm">{t("watchExternal")}<span aria-hidden="true">↗</span></a>
    <dialog ref={dialog} data-motion={animate} aria-labelledby={`video-title-${video.id}`} onCancel={event => { event.preventDefault(); setOpen(false); }} onKeyDown={keydown} onClick={event => { if (event.target === event.currentTarget) setOpen(false); }} className="video-dialog fixed inset-0 m-auto max-h-[calc(100dvh-24px)] w-[min(440px,calc(100vw-24px))] max-w-none overflow-y-auto overscroll-contain rounded-xl border border-white/15 bg-[#101b17] p-4 text-white backdrop:bg-black/75">
      <span tabIndex={0} onFocus={() => external.current?.focus()} className="sr-only" />
      <div className="sticky -top-4 z-10 -mx-1 mb-3 flex items-center justify-between gap-3 bg-[#101b17] px-1 py-1"><h2 id={`video-title-${video.id}`} className="min-w-0 text-base font-semibold">{title}</h2><button ref={close} type="button" onClick={() => setOpen(false)} aria-label={t("closeVideo")} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/30 hover:bg-white/10"><HiX size={24} aria-hidden="true" /></button></div>
      {open && <iframe ref={player} src={`https://www.tiktok.com/player/v1/${video.id}?autoplay=0&music_info=1&description=1`} title={title} allow="encrypted-media; fullscreen; picture-in-picture" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" className="mx-auto block h-[min(64dvh,640px)] w-full rounded-md border-0 bg-black" />}
      <p className="mb-1 mt-3 text-sm text-white/85">{t("playerHelp")}</p>
      <a ref={external} href={video.url} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-white underline underline-offset-4">{t("watchExternal")}<span aria-hidden="true">↗</span></a>
      <span tabIndex={0} onFocus={() => close.current?.focus()} className="sr-only" />
    </dialog>
  </>;
}
