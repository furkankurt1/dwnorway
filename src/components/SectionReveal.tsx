"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

/** A one-time entrance for offscreen modules; the HTML is always visible. */
export default function SectionReveal() {
  const pathname = usePathname();

  useEffect(() => {
    if (typeof IntersectionObserver !== "function" || typeof Element.prototype.animate !== "function") return;

    const content = document.getElementById("main-content");
    if (!content) return;
    const main: HTMLElement = content;

    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const pending = new Set<HTMLElement>();
    const running = new Map<HTMLElement, Animation>();
    const seen = new WeakSet<HTMLElement>();
    let frame = 0;

    function anchorTarget(hash = window.location.hash) {
      try {
        return hash ? document.getElementById(decodeURIComponent(hash.slice(1))) : null;
      } catch {
        return null;
      }
    }

    function skipTarget(target: EventTarget | null) {
      if (!(target instanceof Node)) return;
      for (const section of pending) {
        if (!section.contains(target)) continue;
        observer.unobserve(section);
        pending.delete(section);
      }
      for (const [section, animation] of running) {
        if (!section.contains(target)) continue;
        animation.cancel();
        running.delete(section);
      }
    }

    const observer = new IntersectionObserver(entries => {
      const anchor = anchorTarget();
      for (const entry of entries) {
        if (!entry.isIntersecting || !(entry.target instanceof HTMLElement)) continue;
        const section = entry.target;
        observer.unobserve(section);
        if (!pending.delete(section) || preference.matches || section.contains(document.activeElement) || (anchor && section.contains(anchor))) continue;

        // No CSS or inline initial state: unsupported/interrupted animations
        // simply leave the original, fully visible content in place.
        const animation = section.animate(
          [{ opacity: 0, transform: "translateY(10px)" }, { opacity: 1, transform: "none" }],
          { duration: 300, easing: "ease-out" },
        );
        running.set(section, animation);
        animation.onfinish = () => {
          animation.cancel();
          running.delete(section);
        };
      }
    }, { threshold: 0 });

    function scan() {
      if (preference.matches) return;
      // Read layout once, before observing. Never animate the hero or any
      // module already visible when this route opens (including restoration).
      const sections = Array.from(main.querySelectorAll<HTMLElement>(":scope > section"));
      const belowViewport = sections.filter((section, index) => !seen.has(section) && index > 0 && !section.querySelector("h1") && section.getBoundingClientRect().top >= window.innerHeight);
      for (const section of sections) seen.add(section);
      for (const section of belowViewport) {
        pending.add(section);
        observer.observe(section);
      }
      skipTarget(anchorTarget());
      skipTarget(document.activeElement);
    }

    function scheduleScan() {
      cancelAnimationFrame(frame);
      if (preference.matches) return;
      const started = performance.now();
      let previousScroll = window.scrollY;
      let stableFrames = 0;
      function settle(now: number) {
        // Next can commit route content before restoring scroll. Wait for two
        // stable frames, at most one second; content stays visible throughout.
        const currentScroll = window.scrollY;
        stableFrames = currentScroll === previousScroll ? stableFrames + 1 : 0;
        previousScroll = currentScroll;
        if (stableFrames >= 2 || now - started >= 1000) scan();
        else frame = requestAnimationFrame(settle);
      }
      frame = requestAnimationFrame(settle);
    }

    // Streamed route sections can arrive after the layout's pathname effect.
    // Observe only direct child replacement, not changes inside each module.
    const contentObserver = new MutationObserver(scheduleScan);
    contentObserver.observe(main, { childList: true });
    scheduleScan();

    function cancelMotion() {
      if (!preference.matches) return;
      cancelAnimationFrame(frame);
      observer.disconnect();
      pending.clear();
      for (const animation of running.values()) animation.cancel();
      running.clear();
    }
    function onFocus(event: FocusEvent) {
      skipTarget(event.target);
    }
    function onHashChange() {
      skipTarget(anchorTarget());
    }
    function onAnchorClick(event: MouseEvent) {
      if (!(event.target instanceof Element)) return;
      const link = event.target.closest<HTMLAnchorElement>("a[href]");
      if (!link) return;
      const destination = new URL(link.href, window.location.href);
      if (destination.origin === window.location.origin && destination.pathname === window.location.pathname) skipTarget(anchorTarget(destination.hash));
    }

    preference.addEventListener("change", cancelMotion);
    document.addEventListener("focusin", onFocus);
    document.addEventListener("click", onAnchorClick, true);
    window.addEventListener("hashchange", onHashChange);

    return () => {
      cancelAnimationFrame(frame);
      contentObserver.disconnect();
      observer.disconnect();
      for (const animation of running.values()) animation.cancel();
      preference.removeEventListener("change", cancelMotion);
      document.removeEventListener("focusin", onFocus);
      document.removeEventListener("click", onAnchorClick, true);
      window.removeEventListener("hashchange", onHashChange);
    };
  }, [pathname]);

  return null;
}
