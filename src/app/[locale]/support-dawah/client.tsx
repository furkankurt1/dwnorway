"use client";

import { useState } from "react";
import Image from "next/image";
import PhotoFrame from "@/components/PhotoFrame";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import QuranRef from "@/components/QuranRef";
import Breadcrumb from "@/components/Breadcrumb";
import PageIntro from "@/components/ui/PageIntro";
import { ButtonLink } from "@/components/ui/Button";
import { siteConfig } from "@/config/site";
import { dawahMedia } from "@/config/media";
import { FaHeart, FaUsers, FaShareAlt } from "react-icons/fa";

export default function SupportDawahPage() {
  const t = useTranslations("supportDawah");
  const r = useTranslations("refreshFlows.support");
  const media = useTranslations("refreshMedia");
  const more = useTranslations("mobileMedia");
  const locale = useLocale();
  const [copyState, setCopyState] = useState<"idle" | "copied" | "manual">("idle");
  const shareUrl = `${siteConfig.url}/${locale}`;
  const numberFormat = new Intl.NumberFormat(locale === "no" ? "nb-NO" : "en-GB");
  const stats = [
    { value: numberFormat.format(siteConfig.stats.converts) + "+", label: t("stat1Label") },
    { value: numberFormat.format(siteConfig.stats.qurans) + "+", label: t("stat2Label") },
    { value: numberFormat.format(siteConfig.stats.literature) + "+", label: t("stat3Label") },
    { value: numberFormat.format(siteConfig.stats.cities), label: t("stat4Label") },
  ];

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopyState("copied");
    } catch {
      setCopyState("manual");
    }
  }

  return (
    <>
      <Breadcrumb items={[{ label: t("title") }]} />
      <PageIntro eyebrow={r("eyebrow")} title={t("title")} description={t("intro")} />

      <section className="px-4 sm:px-6 pt-8 pb-14 md:pb-20">
        <div className="max-w-6xl mx-auto">
          <h2 className="sr-only">{t("howToSupportTitle")}</h2>
          <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,16rem),1fr))] gap-5">
            <div className="motion-card p-6 sm:p-8 rounded-2xl bg-[var(--color-primary)] text-white flex flex-col items-start" data-card-tone="deep">
              <FaHeart size={22} aria-hidden="true" className="motion-card-icon mb-5 text-white/80" />
              <h3 className="text-2xl font-[family-name:var(--font-heading)] font-semibold mb-3">{t("how1Title")}</h3>
              <p className="text-white/85 leading-relaxed mb-6 flex-1">{t("how1Text")}</p>
              <ButtonLink href="/donate" variant="white" size="md">{t("how1Cta")}</ButtonLink>
            </div>
            <div className="motion-card p-6 sm:p-8 rounded-2xl bg-[var(--color-light)] flex flex-col items-start">
              <FaUsers size={24} aria-hidden="true" className="motion-card-icon mb-5 text-[var(--color-primary)]" />
              <h3 className="text-2xl font-[family-name:var(--font-heading)] font-semibold text-[var(--color-dark)] mb-3">{t("how2Title")}</h3>
              <p className="text-[var(--color-gray)] leading-relaxed mb-6 flex-1">{t("how2Text")}</p>
              <ButtonLink href="/contact-us?topic=volunteer#contact-form" variant="secondary" size="md">{t("how2Cta")}</ButtonLink>
            </div>
            <div className="motion-card p-6 sm:p-8 rounded-2xl bg-[var(--color-light)] flex flex-col items-start">
              <FaShareAlt size={22} aria-hidden="true" className="motion-card-icon mb-5 text-[var(--color-primary)]" />
              <h3 className="text-2xl font-[family-name:var(--font-heading)] font-semibold text-[var(--color-dark)] mb-3">{t("how3Title")}</h3>
              <p className="text-[var(--color-gray)] leading-relaxed mb-6 flex-1">{t("how3Text")}</p>
              <button type="button" onClick={copyLink} className="px-5 py-2.5 border border-[var(--color-primary)] text-[var(--color-primary)] rounded-full font-semibold hover:bg-white transition-colors">{copyState === "copied" ? r("copied") : r("copyLink")}</button>
              <span role="status" className="text-sm mt-3 text-[var(--color-gray)]">{copyState === "copied" ? r("copiedHelp") : copyState === "manual" ? r("manualCopy") : ""}</span>
              {copyState === "manual" && <input type="text" readOnly value={shareUrl} onFocus={(event) => event.currentTarget.select()} aria-label={r("shareUrl")} className="mt-2 w-full rounded-lg border border-[var(--color-border)] p-3 text-sm text-[var(--color-dark)] bg-white" />}
            </div>
          </div>
        </div>
      </section>

      <section className="site-container pb-12 md:pb-16">
        <h2 className="mb-6 text-2xl text-[var(--color-primary)] md:text-3xl">{more("supportPhotosTitle")}</h2>
        <div className="grid gap-6 sm:grid-cols-2">{[dawahMedia.general[2], dawahMedia.cities.stavanger[0]].map(photo => <figure key={photo.id}><PhotoFrame className="relative aspect-[4/3] overflow-hidden rounded-lg"><Image src={photo.src} alt={media(photo.altKey)} fill sizes="(max-width: 639px) 100vw, 50vw" className="photo-image object-cover" style={{ objectPosition: photo.objectPosition }} /></PhotoFrame><figcaption className="mt-3 text-sm leading-relaxed text-[var(--color-gray)]">{media(photo.captionKey)}</figcaption></figure>)}</div>
      </section>

      <section className="bg-[var(--color-light)] py-14 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl font-[family-name:var(--font-heading)] font-semibold text-[var(--color-dark)] mb-4">{t("achievementsTitle")}</h2>
          <p className="text-[var(--color-gray)] max-w-2xl leading-relaxed mb-8">{t("achievementsText")}</p>
          <dl className="grid grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-8">
            {stats.map(({ value, label }) => <div key={label} className="border-t border-[var(--color-border)] pt-5"><dd className="text-3xl sm:text-4xl font-[family-name:var(--font-heading)] font-semibold text-[var(--color-primary)] tabular-nums mb-2">{value}</dd><dt className="text-sm text-[var(--color-gray)]">{label}</dt></div>)}
          </dl>
          <Link href="/gallery" className="inline-flex min-h-11 items-center gap-2 text-[var(--color-primary)] font-semibold underline underline-offset-4 mt-8">{r("seeWork")} <span aria-hidden="true">→</span></Link>
        </div>
      </section>

      <section className="py-14 md:py-20 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto grid lg:grid-cols-[1fr_1.5fr] gap-8 lg:gap-16">
          <div>
            <h2 className="text-3xl font-[family-name:var(--font-heading)] font-semibold text-[var(--color-dark)] mb-4">{t("whySupportTitle")}</h2>
            <p className="text-[var(--color-gray)] leading-relaxed">{t("whySupportIntro")}</p>
          </div>
          <div className="grid sm:grid-cols-2 gap-x-8 gap-y-8">
            {[1, 2, 3, 4].map((item) => <div key={item}><h3 className="font-semibold text-[var(--color-dark)] mb-2">{t(`why${item}Title`)}</h3><p className="text-sm text-[var(--color-gray)] leading-relaxed">{t(`why${item}Text`)}</p></div>)}
          </div>
        </div>
      </section>

      <section className="bg-[var(--color-light)] px-4 sm:px-6 py-14">
        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-16">
          {(["mission", "vision"] as const).map((key) => <div key={key}><h2 className="text-2xl font-[family-name:var(--font-heading)] font-semibold text-[var(--color-dark)] mb-4">{t(`${key}Title`)}</h2><p className="text-[var(--color-gray)] leading-relaxed">{t(`${key}Text`)}</p></div>)}
        </div>
      </section>

      <section className="px-4 sm:px-6 py-14">
        <blockquote className="max-w-3xl mx-auto border-l-2 border-[var(--color-border)] pl-6">
          <p className="text-lg text-[var(--color-dark)] leading-relaxed mb-3">“{t("quoteText")}”</p>
          <cite className="text-[var(--color-gold-text)] text-sm not-italic font-semibold"><QuranRef>{t("quoteRef")}</QuranRef></cite>
        </blockquote>
      </section>
    </>
  );
}
