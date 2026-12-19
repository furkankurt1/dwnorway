"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import QuranRef from "@/components/QuranRef";
import Breadcrumb from "@/components/Breadcrumb";
import PageIntro from "@/components/ui/PageIntro";
import { ButtonLink } from "@/components/ui/Button";
import { siteConfig } from "@/config/site";
import { HiArrowRight, HiExternalLink } from "react-icons/hi";
import Image from "next/image";
import { dawahMedia } from "@/config/media";

export default function FreeQuranPage() {
  const t = useTranslations("freeQuran");
  const r = useTranslations("refreshFlows.quran");
  const media = useTranslations("refreshMedia");

  return (
    <>
      <Breadcrumb items={[{ label: t("title") }]} />
      <PageIntro eyebrow={r("eyebrow")} title={r("title")} description={t("intro")}>
        <div className="flex flex-wrap items-center gap-4 mt-7">
          <ButtonLink href="https://gratiskoran.no" external>{r("request")}<HiExternalLink size={16} aria-hidden="true" /></ButtonLink>
          <a href="#about-quran" className="font-semibold text-[var(--color-primary)] underline underline-offset-4">{r("readFirst")}</a>
        </div>
        <div className="mt-8 max-w-4xl">
          <h2 className="text-lg font-medium text-[var(--color-dark)]">{r("standsTitle")}</h2>
          <ul className="mt-3 flex flex-wrap gap-2">
            {siteConfig.cities.map((city) => (
              <li key={city} className="rounded-md border border-[var(--color-border)] bg-white px-4 py-2 text-sm font-semibold text-[var(--color-primary)]">{city}</li>
            ))}
          </ul>
          <p className="mt-3 text-sm leading-relaxed text-[var(--color-gray)]">{r("standsText")} <Link href="/contact-us#contact-form" className="font-semibold text-[var(--color-primary)] underline underline-offset-4">{r("standsContact")}</Link></p>
        </div>
        <dl className="grid sm:grid-cols-3 gap-5 border-t border-[var(--color-border)] pt-6 mt-8 max-w-4xl">
          {(["languages", "delivery", "cost"] as const).map((key) => (
            <div key={key}>
              <dt className="font-semibold text-[var(--color-dark)] mb-1">{r(`${key}Title`)}</dt>
              <dd className="text-sm leading-relaxed text-[var(--color-gray)]">{r(`${key}Text`)}</dd>
            </div>
          ))}
        </dl>
      </PageIntro>

      <section className="px-4 sm:px-6 py-10 border-b border-[var(--color-border)]">
        <div className="max-w-6xl mx-auto">
          <div className="max-w-3xl">
            <h2 className="text-2xl font-[family-name:var(--font-heading)] font-medium text-[var(--color-dark)] mb-4">{r("howTitle")}</h2>
            <ol className="space-y-3 text-[var(--color-gray)]">
              {[1, 2, 3].map((step) => (
                <li key={step} className="flex gap-3 items-start">
                  <span className="shrink-0 text-sm w-6 h-6 flex items-center justify-center rounded-full bg-[var(--color-light)] text-[var(--color-primary)] font-semibold">{step}</span>
                  <span className="leading-relaxed">{r(`step${step}`)}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* The real route a Quran takes: shipment, post office, hand-over. Scrolls
          sideways on phones so each photograph stays large enough to read. */}
      <section className="section-py-sm border-b border-[var(--color-border)]" aria-labelledby="quran-journey-title">
        <div className="site-container">
          <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between md:gap-12">
            <h2 id="quran-journey-title" className="text-[clamp(1.75rem,3.2vw,2.5rem)] leading-tight text-[var(--color-primary)]">{media("quranJourneyTitle")}</h2>
            <p className="max-w-md leading-relaxed text-[var(--color-gray)]">{media("quranJourneyText")}</p>
          </div>
        </div>
        <ul className="mt-8 flex snap-x snap-mandatory gap-3 overflow-x-auto overscroll-x-contain px-4 pb-2 [scrollbar-width:none] sm:px-6 md:mx-auto md:grid md:w-[min(100%-3rem,1240px)] md:grid-cols-4 md:gap-5 md:overflow-visible md:px-0">
          {dawahMedia.quran.map((photo) => (
            <li key={photo.id} className="w-[72%] max-w-[300px] shrink-0 snap-start md:w-auto md:max-w-none">
              <figure>
                <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-[var(--color-light)]">
                  <Image src={photo.src} alt={media(photo.altKey)} fill sizes="(max-width: 767px) 72vw, 25vw" className="object-cover" style={{ objectPosition: photo.objectPosition }} />
                </div>
                <figcaption className="mt-3 text-sm leading-relaxed text-[var(--color-gray)]">{media(photo.captionKey)}</figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </section>

      <section id="about-quran" className="py-14 md:py-20 px-4 sm:px-6 scroll-mt-28">
        <div className="max-w-6xl mx-auto grid lg:grid-cols-[1.2fr_1fr] gap-10 lg:gap-20">
          <div>
            <p className="text-xs font-semibold text-[var(--color-gold-text)] mb-3">{r("understand")}</p>
            <h2 className="text-3xl font-[family-name:var(--font-heading)] font-medium text-[var(--color-dark)] mb-5">{t("aboutTitle")}</h2>
            <p className="text-[var(--color-gray)] leading-relaxed mb-5">{t("heroText")}</p>
            <p className="text-[var(--color-gray)] leading-relaxed">{t("aboutText")}</p>
          </div>
          <blockquote className="motion-card bg-[var(--color-light)] rounded-2xl p-7 sm:p-9 self-start">
            <p lang="ar" dir="rtl" className="text-2xl sm:text-3xl font-arabic text-[var(--color-dark)] mb-5 leading-loose">{t("quoteArabic")}</p>
            <p className="text-[var(--color-gray)] leading-relaxed mb-4">“{t("quoteText")}”</p>
            <cite className="text-sm text-[var(--color-gold-text)] not-italic font-semibold"><QuranRef>{t("quoteRef")}</QuranRef></cite>
          </blockquote>
        </div>
      </section>

      <section className="bg-[var(--color-light)] py-14 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl font-[family-name:var(--font-heading)] font-medium text-[var(--color-dark)] mb-8">{t("reasonsTitle")}</h2>
          <div className="grid sm:grid-cols-2 gap-x-12 gap-y-8">
            {[1, 2, 3, 4].map((item) => (
              <div key={item} className="border-t border-[var(--color-border)] pt-5">
                <h3 className="font-medium text-[var(--color-dark)] mb-2">{t(`reason${item}Title`)}</h3>
                <p className="text-sm text-[var(--color-gray)] leading-relaxed">{t(`reason${item}Text`)}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-14 md:py-20 px-4 sm:px-6">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-3xl font-[family-name:var(--font-heading)] font-medium text-[var(--color-dark)] mb-7">{t("faqTitle")}</h2>
          <div className="divide-y divide-[var(--color-border)] border-y border-[var(--color-border)]">
            {[1, 2, 3, 4].map((item) => (
              <details key={item} className="group py-5">
                <summary className="font-semibold text-[var(--color-dark)] cursor-pointer list-none flex justify-between items-center gap-4">
                  <span>{t(`faqQ${item}`)}</span><span aria-hidden="true" className="text-[var(--color-primary)] text-xl shrink-0 group-open:rotate-45 transition-transform">+</span>
                </summary>
                <p className="pt-3 text-[var(--color-gray)] leading-relaxed">{t(`faqA${item}`)}</p>
              </details>
            ))}
          </div>
          <div className="mt-8 flex flex-wrap gap-x-8 gap-y-4">
            <Link href="/why-islam" className="inline-flex items-center gap-2 text-[var(--color-primary)] font-semibold">{r("exploreIslam")} <HiArrowRight size={16} aria-hidden="true" /></Link>
            <Link href="/new-muslims" className="inline-flex items-center gap-2 text-[var(--color-primary)] font-semibold">{r("newMuslims")} <HiArrowRight size={16} aria-hidden="true" /></Link>
          </div>
        </div>
      </section>
    </>
  );
}
