"use client";

import { useLocale, useTranslations } from "next-intl";
import { siteConfig } from "@/config/site";

export default function NorwayResources() {
  const t = useTranslations("norwayResources");
  const locale = useLocale();
  const resources = [
    { key: "converts", href: `${siteConfig.norwayResources.converts}/${locale === "no" ? "nb" : "en"}` },
    { key: "mosque", href: `${siteConfig.norwayResources.mosque}/${locale === "no" ? "no" : "en"}` },
  ];

  return (
    <section id="norway-resources" aria-labelledby="norway-resources-title" className="px-4 pb-14 sm:px-6 md:pb-20">
      <div className="mx-auto max-w-6xl border-t border-[var(--color-border)] pt-10">
        <p className="mb-3 text-xs font-semibold uppercase tracking-[0.16em] text-[var(--color-gold-text)]">{t("eyebrow")}</p>
        <h2 id="norway-resources-title" className="text-2xl font-semibold text-[var(--color-dark)] sm:text-3xl">{t("title")}</h2>
        <p className="mt-3 max-w-2xl leading-relaxed text-[var(--color-gray)]">{t("intro")}</p>
        <div className="mt-7 grid gap-5 md:grid-cols-2">
          {resources.map(({ key, href }) => (
            <article key={key} className="motion-card flex flex-col rounded-xl border border-[var(--color-border)] bg-white p-6 sm:p-7">
              <p className="mb-3 text-sm text-[var(--color-gold-text)]">{t(`${key}.category`)}</p>
              <h3 className="text-xl font-semibold text-[var(--color-primary)]" translate="no">{t(`${key}.name`)}</h3>
              <p className="mb-6 mt-3 leading-relaxed text-[var(--color-gray)]">{t(`${key}.description`)}</p>
              <a href={href} className="mt-auto inline-flex min-h-11 w-fit items-center gap-2 font-semibold text-[var(--color-primary)] underline decoration-[var(--color-primary)]/30 underline-offset-4 hover:decoration-current">
                {t(`${key}.link`)}<span className="motion-card-arrow" aria-hidden="true">↗</span>
              </a>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
