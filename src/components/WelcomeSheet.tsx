"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import { HiX } from "react-icons/hi";
import { Link } from "@/i18n/navigation";
import QuranRef from "@/components/QuranRef";

const SEEN_KEY = "dwn-welcome-v1";
const PRIVACY_KEY = "dwn-privacy-notice-v1";
const DELAY_MS = 12000;
const SCROLL_SHARE = 0.33;
/** Never interrupt someone who is already donating, writing to us or reading legal text. */
const QUIET_PATHS = ["/donate", "/contact-us", "/privacy-policy", "/terms", "/donation-agreement"];

/** Splits text into words for the staggered entrance; Quranic pause marks stay with their word. */
function Words({ text, start, step }: { text: string; start: number; step: number }) {
  const words = text.split(" ").reduce<string[]>((list, word) => {
    if (/^[\u06D6-\u06DC]$/.test(word) && list.length) list[list.length - 1] += ` ${word}`;
    else list.push(word);
    return list;
  }, []);
  return <>{words.map((word, index) => <span key={index}><span className="welcome-word" style={{ "--d": `${start + index * step}ms` } as React.CSSProperties}>{word}</span>{index < words.length - 1 ? " " : ""}</span>)}</>;
}

const fade = (delay: number) => ({ "--d": `${delay}ms` }) as React.CSSProperties;

function read(key: string) {
  try { return window.localStorage.getItem(key); } catch { return "unavailable"; }
}

/**
 * First-visit welcome: a bottom sheet on phones, a centred dialog on larger
 * screens. It waits for real engagement (time or scroll) and for the privacy
 * notice, appears once per browser, and never on transactional pages.
 */
export default function WelcomeSheet() {
  const t = useTranslations("welcome");
  const pathname = usePathname() || "/";
  const dialog = useRef<HTMLDialogElement>(null);
  const sheet = useRef<HTMLDivElement>(null);
  const drag = useRef<{ id: number; y: number; dy: number } | null>(null);
  const [mounted, setMounted] = useState(false);
  const [open, setOpen] = useState(false);

  const quiet = QUIET_PATHS.some((path) => pathname.replace(/^\/(en|no)(?=\/|$)/, "").startsWith(path));

  useEffect(() => {
    if (quiet || read(SEEN_KEY)) return;
    let timer = 0;
    const show = () => {
      cleanup();
      if (read(SEEN_KEY)) return;
      try { window.localStorage.setItem(SEEN_KEY, "shown"); } catch { /* shows once per session instead */ }
      setMounted(true);
    };
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (max > 0 && window.scrollY / max >= SCROLL_SHARE) show();
    };
    const start = () => {
      timer = window.setTimeout(show, DELAY_MS);
      window.addEventListener("scroll", onScroll, { passive: true });
      // A restored scroll position (reload, back button) counts as engagement too.
      onScroll();
    };
    const afterPrivacy = () => { window.setTimeout(start, 1500); };
    function cleanup() {
      window.clearTimeout(timer);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("dwn:privacy-ack", afterPrivacy);
    }
    if (read(PRIVACY_KEY)) start();
    else window.addEventListener("dwn:privacy-ack", afterPrivacy);
    return cleanup;
  }, [quiet]);

  // Open the native modal (focus trap, Escape, inert page) once it is in the DOM.
  useEffect(() => {
    const element = dialog.current;
    if (!mounted || !element || element.open) return;
    element.showModal();
    document.documentElement.style.overflow = "hidden";
    const frame = requestAnimationFrame(() => setOpen(true));
    return () => cancelAnimationFrame(frame);
  }, [mounted]);

  const close = useCallback(() => {
    setOpen(false);
    document.documentElement.style.overflow = "";
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.setTimeout(() => { dialog.current?.close(); setMounted(false); }, reduced ? 0 : 320);
  }, []);

  useEffect(() => () => { document.documentElement.style.overflow = ""; }, []);

  if (!mounted) return null;

  // Phones: drag the sheet down past a threshold to dismiss it.
  const onPointerDown = (event: React.PointerEvent) => {
    if (event.pointerType === "mouse" || window.matchMedia("(min-width: 640px)").matches) return;
    drag.current = { id: event.pointerId, y: event.clientY, dy: 0 };
    event.currentTarget.setPointerCapture(event.pointerId);
    if (sheet.current) sheet.current.style.transition = "none";
  };
  const onPointerMove = (event: React.PointerEvent) => {
    const state = drag.current;
    if (!state || state.id !== event.pointerId || !sheet.current) return;
    state.dy = Math.max(0, event.clientY - state.y);
    sheet.current.style.transform = `translateY(${state.dy}px)`;
  };
  const onPointerEnd = () => {
    const state = drag.current;
    drag.current = null;
    if (!state || !sheet.current) return;
    sheet.current.style.transition = "";
    sheet.current.style.transform = "";
    if (state.dy > 90) close();
  };

  return (
    <dialog
      ref={dialog}
      aria-labelledby="welcome-title"
      aria-describedby="welcome-text"
      onCancel={(event) => { event.preventDefault(); close(); }}
      onClick={(event) => { if (event.target === event.currentTarget) close(); }}
      data-open={open}
      className="welcome-dialog m-0 h-full max-h-none w-full max-w-none bg-transparent p-0 backdrop:bg-transparent"
    >
      <div className="flex h-full items-end justify-center sm:items-center sm:p-6" onClick={(event) => { if (event.target === event.currentTarget) close(); }}>
        <div
          ref={sheet}
          // The card itself takes focus on open, so no control shows a focus ring
          // and screen readers start from the top of the message.
          tabIndex={-1}
          autoFocus
          className="welcome-sheet relative outline-none max-h-[92dvh] w-full overflow-y-auto overscroll-contain rounded-t-[1.75rem] bg-[var(--color-surface)] pb-[max(1.25rem,env(safe-area-inset-bottom))] shadow-[0_-24px_60px_-30px_rgb(0_0_0/.55)] sm:max-w-[30rem] sm:rounded-3xl sm:pb-0 md:grid md:max-w-[58rem] md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] md:overflow-hidden"
        >
          {/* The verse the message rests on (Ash-Shu'ara 26:109), arriving word by word. */}
          <div
            className="band-night lattice relative flex touch-none flex-col justify-center overflow-hidden rounded-t-[1.75rem] px-6 pb-7 pt-11 text-center sm:rounded-t-3xl md:rounded-none md:px-10 md:py-14"
            onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerEnd} onPointerCancel={onPointerEnd}
          >
            <span aria-hidden="true" className="absolute left-1/2 top-2.5 h-1.5 w-11 -translate-x-1/2 rounded-full bg-white/35 sm:hidden" />
            <p lang="ar" dir="rtl" className="font-arabic text-[clamp(1.55rem,6.4vw,2.3rem)] leading-[1.95] text-white">
              <Words text={t("verseArabic")} start={150} step={140} />
            </p>
            <div className="mx-auto mt-4 h-px w-12 bg-[var(--color-gold)]/70 welcome-fade" style={fade(1650)} />
            <blockquote className="welcome-fade mt-4 font-[family-name:var(--font-heading)] text-[1.125rem] italic leading-snug text-white/85 md:text-[1.25rem]" style={fade(1800)}>“{t("verse")}”</blockquote>
            <p className="welcome-fade mt-2 text-sm text-[var(--color-gold)]" style={fade(2050)}><QuranRef>{t("verseRef")}</QuranRef></p>
          </div>

          <button type="button" onClick={close} aria-label={t("close")} className="absolute right-3 top-3 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white backdrop-blur hover:bg-white/20 md:bg-[var(--color-light)] md:text-[var(--color-primary)] md:hover:bg-[var(--color-border)]">
            <HiX size={20} aria-hidden="true" />
          </button>

          <div className="px-6 pb-2 pt-6 sm:px-8 sm:pb-8 md:flex md:flex-col md:justify-center md:px-10 md:py-12">
            <p className="eyebrow welcome-fade" style={fade(250)}>{t("eyebrow")}</p>
            <h2 id="welcome-title" className="mt-3 text-[clamp(1.75rem,7vw,2.25rem)] leading-[1.08] text-[var(--color-primary)]">
              <Words text={t("title")} start={400} step={90} />
            </h2>
            <p id="welcome-text" className="welcome-fade mt-3 text-[1.0625rem] leading-relaxed text-[var(--color-dark)]" style={fade(1050)}>{t("text")}</p>
            <div className="mt-6 grid gap-2.5">
              <Link href="/contact-us#contact-form" onClick={close} style={fade(1400)} className="welcome-fade action-button flex min-h-[52px] items-center justify-center rounded-full bg-[var(--color-primary)] px-6 font-semibold text-white hover:bg-[var(--color-primary-hover)]">{t("primary")}</Link>
              <Link href="/free-quran" onClick={close} style={fade(1500)} className="welcome-fade flex min-h-[52px] items-center justify-center rounded-full border border-[var(--color-primary)]/25 bg-white px-6 font-semibold text-[var(--color-primary)] hover:border-[var(--color-primary)]">{t("secondary")}</Link>
              <button type="button" onClick={close} style={fade(1600)} className="welcome-fade min-h-11 text-[0.9375rem] font-medium text-[var(--color-gray)] underline decoration-[var(--color-border)] underline-offset-4 hover:text-[var(--color-primary)]">{t("later")}</button>
            </div>
          </div>
        </div>
      </div>
    </dialog>
  );
}
