"use client";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { HiChevronDown, HiMenu, HiX } from "react-icons/hi";
import { Link } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";

function stripLocale(path: string) {
  for (const locale of routing.locales) {
    if (path === `/${locale}`) return "/";
    if (path.startsWith(`/${locale}/`)) return path.slice(locale.length + 1);
  }
  return path || "/";
}

function navigateToLocale(next: (typeof routing.locales)[number]) {
  const currentPath = stripLocale(window.location.pathname);
  document.cookie = `NEXT_LOCALE=${next}; path=/; max-age=31536000; SameSite=Lax`;
  window.location.assign(`/${next}${currentPath === "/" ? "" : currentPath}${window.location.search}${window.location.hash}`);
}

export default function Header() {
  const t = useTranslations("nav"), r = useTranslations("refresh");
  const locale = useLocale();
  const pathname = stripLocale(usePathname() || "/");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dropdown, setDropdown] = useState<string | null>(null);
  const [headerHeight, setHeaderHeight] = useState(80);
  const header = useRef<HTMLElement>(null), toggle = useRef<HTMLButtonElement>(null);
  const groups = [
    { key: "learn", label: t("learnIslam"), links: [
      { href: "/what-is-islam", label: t("whatIsIslam") }, { href: "/why-islam", label: t("whyIslam") },
      { href: "/who-is-muhammad", label: t("whoIsMuhammad") }, { href: "/five-pillars", label: t("fivePillars") },
    ] },
    { key: "about", label: t("aboutUs"), links: [
      { href: "/about-us", label: t("aboutUs") }, { href: "/about-us/our-team", label: t("ourTeam") },
      { href: "/gallery", label: t("gallery") }, { href: "/contact-us", label: t("contactUs") },
    ] },
  ];
  const direct = [
    { href: "/free-quran", label: t("freeQuran") }, { href: "/new-muslims", label: t("newMuslims") },
    { href: "/support-dawah", label: t("supportDawah") },
  ];
  const close = () => { setMobileOpen(false); setDropdown(null); };
  const switchLocale = (next: (typeof routing.locales)[number]) => {
    if (next === locale) return;
    navigateToLocale(next);
  };
  useEffect(() => {
    const onPointer = (event: PointerEvent) => { if (!header.current?.contains(event.target as Node)) setDropdown(null); };
    document.addEventListener("pointerdown", onPointer);
    return () => document.removeEventListener("pointerdown", onPointer);
  }, []);
  useEffect(() => {
    const element = header.current;
    if (!element) return;
    const observer = new ResizeObserver(() => setHeaderHeight(Math.ceil(element.getBoundingClientRect().height)));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    if (!mobileOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const background = Array.from(document.querySelectorAll<HTMLElement>("main, footer")).map(element => ({ element, inert: element.inert }));
    background.forEach(({ element }) => { element.inert = true; });
    const focusable = () => Array.from(header.current?.querySelectorAll<HTMLElement>('a[href], button:not([disabled])') || []).filter(element => element.getClientRects().length && getComputedStyle(element).visibility !== "hidden");
    const focusFirstLink = () => (header.current?.querySelector<HTMLElement>("#mobile-nav a") || focusable()[0])?.focus({ preventScroll: true });
    focusFirstLink();
    const desktop = window.matchMedia("(min-width: 1280px)");
    const resize = () => { if (desktop.matches) setMobileOpen(false); };
    desktop.addEventListener("change", resize);
    const keydown = (event: KeyboardEvent) => {
      if (event.key === "Escape") { event.preventDefault(); setMobileOpen(false); toggle.current?.focus({ preventScroll: true }); return; }
      if (event.key !== "Tab") return;
      // Safari's default Tab order can skip links. Own the complete cycle so
      // it cannot jump from the menu toggle into controls behind the menu.
      event.preventDefault();
      const nodes = focusable();
      const current = nodes.indexOf(document.activeElement as HTMLElement);
      const next = current < 0 ? 0 : (current + (event.shiftKey ? -1 : 1) + nodes.length) % nodes.length;
      nodes[next]?.focus();
    };
    const focusin = (event: FocusEvent) => { if (!header.current?.contains(event.target as Node)) focusFirstLink(); };
    document.addEventListener("keydown", keydown);
    document.addEventListener("focusin", focusin);
    return () => { document.body.style.overflow = previousOverflow; background.forEach(({ element, inert }) => { element.inert = inert; }); desktop.removeEventListener("change", resize); document.removeEventListener("keydown", keydown); document.removeEventListener("focusin", focusin); };
  }, [mobileOpen]);
  return <header ref={header} className="sticky top-0 z-[70] border-b border-[var(--color-border)] bg-[var(--color-surface)]" onKeyDown={event => {
    if (event.key === "Escape" && dropdown) { const button = header.current?.querySelector<HTMLButtonElement>(`[aria-controls="nav-${dropdown}"]`); setDropdown(null); button?.focus(); }
  }}>
    <div className="site-container grid min-h-[80px] grid-cols-[auto_minmax(0,1fr)] items-center gap-x-3 gap-y-2 py-[12px] sm:flex sm:flex-wrap sm:justify-between">
      <Link href="/" onClick={close} aria-label={r("homeLabel")} className="shrink-0">
        {/* Frame only the original emblem; the wordmark starts below this viewport. */}
        <span className="relative block h-[56px] w-[42px] overflow-hidden">
          <Image src="/images/logo.png" width={142} height={102} sizes="108px" priority alt={r("brand")} className="absolute -left-[36px] top-0 h-auto w-[108px] max-w-none" />
        </span>
      </Link>
      <nav className="hidden max-w-full flex-wrap items-center gap-1 xl:flex" aria-label={r("mainNavigation")}>
        <Link href="/" onClick={close} className="nav-link" aria-current={pathname === "/" ? "page" : undefined}>{t("home")}</Link>
        {direct.map(link => <Link key={link.href} href={link.href} onClick={close} className="nav-link" aria-current={pathname === link.href ? "page" : undefined}>{link.label}</Link>)}
        {groups.map(group => <div className="relative" key={group.key}>
          <button type="button" className="nav-link" data-active={group.links.some(link => link.href === pathname)} aria-expanded={dropdown === group.key} aria-controls={`nav-${group.key}`} onClick={() => setDropdown(dropdown === group.key ? null : group.key)}>{group.label}<HiChevronDown aria-hidden="true" className={dropdown === group.key ? "rotate-180" : ""} /></button>
          {dropdown === group.key && <div id={`nav-${group.key}`} className="absolute right-0 top-full mt-2 min-w-64 rounded-lg border border-[var(--color-border)] bg-white p-2 shadow-lg">{group.links.map(link => <Link key={link.href} href={link.href} className="nav-link" aria-current={pathname === link.href ? "page" : undefined} onClick={close}>{link.label}</Link>)}</div>}
        </div>)}
      </nav>
      <div role="group" aria-label={r("languageGroup")} className="col-span-2 col-start-1 row-start-2 flex w-full min-w-0 flex-wrap gap-[2px] rounded-lg border border-[var(--color-border)] bg-white p-[3px] sm:ml-auto sm:w-auto sm:shrink-0 xl:ml-0">
        {routing.locales.map(language => <button key={language} type="button" lang="en" aria-pressed={locale === language} onClick={() => switchLocale(language)} className={`min-h-[44px] min-w-max flex-1 whitespace-nowrap rounded-md px-[6px] text-sm font-semibold ${locale === language ? "bg-[var(--color-primary)] text-white shadow-sm" : "text-[var(--color-primary)] hover:bg-[var(--color-light)]"}`}>{r(language === "en" ? "languageEnglish" : "languageNorwegian")}</button>)}
      </div>
      <div className="col-start-2 row-start-1 flex min-w-0 max-w-full flex-wrap items-center justify-end gap-[8px] sm:shrink-0 sm:flex-nowrap sm:gap-3">
        <Link href="/donate" onClick={close} className="inline-flex min-h-[44px] items-center rounded-md bg-[var(--color-primary)] px-[12px] font-semibold text-white hover:bg-[var(--color-primary-hover)]">{t("donate")}</Link>
        <button ref={toggle} type="button" className="flex h-[44px] w-[44px] shrink-0 items-center justify-center rounded-md hover:bg-[var(--color-light)] xl:hidden" aria-expanded={mobileOpen} aria-controls="mobile-nav" aria-label={mobileOpen ? r("closeMenu") : r("openMenu")} onClick={() => setMobileOpen(!mobileOpen)}>{mobileOpen ? <HiX size={25} aria-hidden="true" /> : <HiMenu size={25} aria-hidden="true" />}</button>
      </div>
    </div>
    {mobileOpen && <nav id="mobile-nav" aria-label={r("mainNavigation")} style={{ top: headerHeight }} className="fixed inset-x-0 bottom-0 overflow-y-auto overscroll-contain bg-[var(--color-surface)] px-5 pb-[max(2rem,env(safe-area-inset-bottom))] pt-4 xl:hidden">
      <div className="mx-auto max-w-2xl">
        {[{href: "/", label:t("home")}, ...direct].map(link => <Link key={link.href} href={link.href} className="nav-link py-3" aria-current={pathname === link.href ? "page" : undefined} onClick={close}>{link.label}</Link>)}
        {groups.map(group => <div key={group.key} className="mt-4 border-t border-[var(--color-border)] pt-5"><p className="eyebrow mb-2 px-3">{group.label}</p>{group.links.map(link => <Link key={link.href} href={link.href} className="nav-link py-3" aria-current={pathname === link.href ? "page" : undefined} onClick={close}>{link.label}</Link>)}</div>)}
      </div>
    </nav>}
  </header>;
}
