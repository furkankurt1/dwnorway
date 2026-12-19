"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

/**
 * Content blocks below the first screen rise into place as they scroll into
 * view, with a short stagger when several arrive together. Only elements that
 * start below the viewport are hidden, and only after hydration, so the first
 * screen never flashes and the page stays readable without JavaScript.
 */
const TARGETS = "h2, h3, p, figure, blockquote, article, details, form, dl, ol > li, ul > li, .motion-card, [data-reveal-block]";
const STAGGER_MS = 80;
const MAX_STAGGER = 5;

export default function ScrollReveal() {
  const pathname = usePathname();

  useEffect(() => {
    const main = document.getElementById("main-content");
    if (!main || typeof IntersectionObserver !== "function") return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reduced.matches) return;

    const finish = (element: HTMLElement) => {
      element.removeAttribute("data-reveal");
      element.style.transitionDelay = "";
    };

    const observer = new IntersectionObserver((entries) => {
      const arriving = entries
        .filter((entry) => entry.isIntersecting)
        .map((entry) => entry.target as HTMLElement)
        .sort((a, b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top || a.getBoundingClientRect().left - b.getBoundingClientRect().left);
      arriving.forEach((element, index) => {
        observer.unobserve(element);
        element.style.transitionDelay = `${Math.min(index, MAX_STAGGER) * STAGGER_MS}ms`;
        element.setAttribute("data-reveal", "in");
        const done = () => finish(element);
        element.addEventListener("transitionend", done, { once: true });
        window.setTimeout(done, 1600 + index * STAGGER_MS);
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });

    const scan = () => {
      const candidates = Array.from(main.querySelectorAll<HTMLElement>(TARGETS));
      const set = new Set(candidates);
      const firstSection = main.querySelector("section");
      const fold = window.innerHeight * 0.92;
      for (const element of candidates) {
        if (element.hasAttribute("data-reveal") || element.dataset.revealSeen) continue;
        element.dataset.revealSeen = "1";
        if (firstSection?.contains(element) || element.closest("header, dialog, [data-no-reveal]")) continue;
        // Animate a card as one piece, not each line inside it.
        let parent = element.parentElement, nested = false;
        while (parent && parent !== main) { if (set.has(parent)) { nested = true; break; } parent = parent.parentElement; }
        if (nested || element.getBoundingClientRect().top < fold) continue;
        element.setAttribute("data-reveal", "pending");
        observer.observe(element);
      }
    };

    let frame = requestAnimationFrame(scan);
    // Client navigation and streamed content add new blocks later.
    const mutations = new MutationObserver(() => { cancelAnimationFrame(frame); frame = requestAnimationFrame(scan); });
    mutations.observe(main, { childList: true, subtree: true });

    const revealAll = () => main.querySelectorAll<HTMLElement>("[data-reveal]").forEach(finish);
    // Jumping to an anchor or printing must never leave content hidden.
    window.addEventListener("hashchange", revealAll);
    window.addEventListener("beforeprint", revealAll);
    reduced.addEventListener("change", revealAll);

    return () => {
      cancelAnimationFrame(frame);
      mutations.disconnect();
      observer.disconnect();
      revealAll();
      window.removeEventListener("hashchange", revealAll);
      window.removeEventListener("beforeprint", revealAll);
      reduced.removeEventListener("change", revealAll);
    };
  }, [pathname]);

  return null;
}
