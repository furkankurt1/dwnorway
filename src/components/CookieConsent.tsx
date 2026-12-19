"use client";
import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";

const STORAGE_KEY = "dwn-privacy-notice-v1";
export default function CookieConsent() {
  const t = useTranslations("cookies");
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    try {
      if (window.localStorage.getItem(STORAGE_KEY)) return;
    } catch { /* The choice still works when storage is unavailable. */ }
    const timeout = window.setTimeout(() => setVisible(true), 600);
    return () => window.clearTimeout(timeout);
  }, []);
  const acknowledge = () => {
    try { window.localStorage.setItem(STORAGE_KEY, "acknowledged"); } catch { /* Session-only acknowledgement. */ }
    setVisible(false);
    window.dispatchEvent(new Event("dwn:privacy-ack"));
  };
  if (!visible) return null;
  return <aside aria-labelledby="cookie-title" className="fixed inset-x-3 bottom-3 z-[60] max-h-[45dvh] overflow-y-auto rounded-lg border border-[var(--color-border)] bg-white p-4 text-[var(--color-dark)] shadow-lg md:left-auto md:right-5 md:w-[390px] md:p-5">
    <h2 id="cookie-title" className="text-base font-medium">{t("title")}</h2>
    <p className="mb-3 mt-2 text-sm leading-relaxed text-[var(--color-gray)]">{t("text")}</p>
    <div className="flex flex-wrap items-center gap-2">
      <button type="button" onClick={acknowledge} className="min-h-11 rounded-md bg-[var(--color-primary)] px-4 text-sm font-semibold text-white hover:bg-[var(--color-primary-hover)]">{t("acknowledge")}</button>
      <Link href="/privacy-policy" className="text-link ml-auto inline-flex min-h-11 items-center text-sm">{t("learnMore")}</Link>
    </div>
  </aside>;
}
