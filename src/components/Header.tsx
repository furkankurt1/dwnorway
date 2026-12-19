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
    const desktop = window.matchMedia("(min-width: 1120px)");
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
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return <header ref={header} data-scrolled={scrolled} className={`sticky top-0 z-[70] isolate border-b transition-[border-color,box-shadow] duration-200 ${scrolled || mobileOpen ? "border-[var(--color-border)] shadow-[0_8px_24px_-20px_rgb(11_38_33/.45)]" : "border-transparent"}`} onKeyDown={event => {
    if (event.key === "Escape" && dropdown) { const button = header.current?.querySelector<HTMLButtonElement>(`[aria-controls="nav-${dropdown}"]`); setDropdown(null); button?.focus(); }
  }}>
    {/* Blur lives on its own layer: backdrop-filter on the header itself would
        trap the fixed mobile menu inside the header box. */}
    <div aria-hidden="true" className={`absolute inset-0 -z-10 ${mobileOpen ? "bg-[var(--color-surface)]" : "bg-[var(--color-surface)]/90 backdrop-blur-md"}`} />
    <div className="site-container flex min-h-[72px] items-center gap-3 py-2">
      <Link href="/" onClick={close} aria-label={r("homeLabel")} className="mr-auto flex shrink-0 items-center gap-3 rounded-lg">
        <Image src="/images/brand/dawah-norway-emblem.png" width={211} height={293} sizes="35px" priority alt={r("brand")} className="h-12 w-auto" />
        <span aria-hidden="true" className="hidden min-w-0 flex-col min-[360px]:flex">
          <span className="font-[family-name:var(--font-heading)] text-[1.35rem] font-medium leading-none tracking-[-0.02em] text-[var(--color-primary)]">{r("brand")}</span>
          <span className="mt-1 truncate text-[0.6875rem] font-medium leading-tight text-[var(--color-gold-text)] sm:text-xs">{r("slogan")}</span>
        </span>
      </Link>
      <nav className="hidden items-center gap-0.5 min-[1120px]:flex" aria-label={r("mainNavigation")}>
        {direct.map(link => <Link key={link.href} href={link.href} onClick={close} className="nav-link" aria-current={pathname === link.href ? "page" : undefined}>{link.label}</Link>)}
        {groups.map(group => <div className="relative" key={group.key}>
          <button type="button" className="nav-link" data-active={group.links.some(link => link.href === pathname)} aria-expanded={dropdown === group.key} aria-controls={`nav-${group.key}`} onClick={() => setDropdown(dropdown === group.key ? null : group.key)}>{group.label}<HiChevronDown aria-hidden="true" className={`transition-transform duration-200 ${dropdown === group.key ? "rotate-180" : ""}`} /></button>
          {dropdown === group.key && <div id={`nav-${group.key}`} className="absolute right-0 top-full mt-2 min-w-64 rounded-2xl border border-[var(--color-border)] bg-white p-2 shadow-[0_24px_48px_-24px_rgb(11_38_33/.35)]">{group.links.map(link => <Link key={link.href} href={link.href} className="nav-link rounded-xl" aria-current={pathname === link.href ? "page" : undefined} onClick={close}>{link.label}</Link>)}</div>}
        </div>)}
      </nav>
      <div role="group" aria-label={r("languageGroup")} className="flex shrink-0 rounded-full border border-[var(--color-border)] bg-white p-[3px] min-[1120px]:ml-2">
        {routing.locales.map(language => <button key={language} type="button" lang="en" aria-pressed={locale === language} aria-label={r(language === "en" ? "languageEnglish" : "languageNorwegian")} title={r(language === "en" ? "languageEnglish" : "languageNorwegian")} onClick={() => switchLocale(language)} className={`min-h-[38px] min-w-[40px] rounded-full px-2.5 text-[0.8125rem] font-semibold uppercase tracking-wide transition-colors duration-150 ${locale === language ? "bg-[var(--color-primary)] text-white" : "text-[var(--color-gray)] hover:text-[var(--color-primary)]"}`}>{language}</button>)}
      </div>
      <Link href="/donate" onClick={close} data-press className="action-button hidden min-h-[44px] shrink-0 items-center rounded-full bg-[var(--color-primary)] px-5 text-[0.9375rem] font-semibold text-white hover:bg-[var(--color-primary-hover)] sm:inline-flex">{t("donate")}</Link>
      <button ref={toggle} type="button" className="flex h-[44px] w-[44px] shrink-0 items-center justify-center rounded-full border border-[var(--color-border)] bg-white text-[var(--color-primary)] min-[1120px]:hidden" aria-expanded={mobileOpen} aria-controls="mobile-nav" aria-label={mobileOpen ? r("closeMenu") : r("openMenu")} onClick={() => setMobileOpen(!mobileOpen)}>{mobileOpen ? <HiX size={22} aria-hidden="true" /> : <HiMenu size={22} aria-hidden="true" />}</button>
    </div>
    {mobileOpen && <nav id="mobile-nav" aria-label={r("mainNavigation")} style={{ top: headerHeight }} className="fixed inset-x-0 bottom-0 overflow-y-auto overscroll-contain bg-[var(--color-surface)] px-5 pb-[max(2rem,env(safe-area-inset-bottom))] pt-6 min-[1120px]:hidden">
      <div className="mx-auto max-w-2xl">
        {/* Donate leads the menu on phones, where the header has no room for it. */}
        <Link href="/donate" onClick={close} className="mb-5 flex min-h-[52px] items-center justify-center rounded-full bg-[var(--color-primary)] px-6 font-semibold text-white sm:hidden">{t("donate")}</Link>
        <div className="grid gap-1">
          {[{href: "/", label:t("home")}, ...direct].map(link => <Link key={link.href} href={link.href} className="flex min-h-[52px] items-center rounded-xl px-3 font-[family-name:var(--font-heading)] text-[1.625rem] leading-tight text-[var(--color-primary)] hover:bg-[var(--color-light)] aria-[current=page]:bg-[var(--color-light)]" aria-current={pathname === link.href ? "page" : undefined} onClick={close}>{link.label}</Link>)}
        </div>
        <div className="mt-6 grid gap-6 border-t border-[var(--color-border)] pt-6 sm:grid-cols-2">
          {groups.map(group => <div key={group.key}><p className="eyebrow mb-2 px-3">{group.label}</p>{group.links.map(link => <Link key={link.href} href={link.href} className="nav-link py-3" aria-current={pathname === link.href ? "page" : undefined} onClick={close}>{link.label}</Link>)}</div>)}
        </div>
      </div>
    </nav>}
  </header>;
}
