"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import FadeIn from "@/components/animations/FadeIn";
import SectionTitle from "@/components/ui/SectionTitle";
import Breadcrumb from "@/components/Breadcrumb";
import ArticleMeta from "@/components/ArticleMeta";
import { CONTENT_LAST_UPDATED } from "@/config/content-dates";
import PageIntro from "@/components/ui/PageIntro";

export default function FivePillarsPage() {
  const t = useTranslations("fivePillars");
  const nav = useTranslations("nav");

  const pillars = [
    { title: t("shahadaTitle"), text: t("shahadaText") },
    { title: t("salahTitle"), text: t("salahText") },
    { title: t("zakatTitle"), text: t("zakatText") },
    { title: t("sawmTitle"), text: t("sawmText") },
    { title: t("hajjTitle"), text: t("hajjText") },
  ];

  const faqs = [
    { q: t("faqQ1"), a: t("faqA1") },
    { q: t("faqQ2"), a: t("faqA2") },
    { q: t("faqQ3"), a: t("faqA3") },
  ];

  const explore = [
    {
      href: "/what-is-islam" as const,
      title: t("exploreWhatIsIslam"),
      text: t("exploreWhatIsIslamText"),
    },
    {
      href: "/new-muslims" as const,
      title: t("exploreNewMuslims"),
      text: t("exploreNewMuslimsText"),
    },
    {
      href: "/free-quran" as const,
      title: t("exploreFreeQuran"),
      text: t("exploreFreeQuranText"),
    },
  ];

  return (
    <>
      <Breadcrumb items={[{ label: nav("fivePillars") }]} />

      <PageIntro eyebrow={nav("learnIslam")} title={t("title")} description={t("intro")}>
        <ArticleMeta updated={CONTENT_LAST_UPDATED["/five-pillars"]} tone="light" />
      </PageIntro>

      {/* Pillars */}
      <section className="section-py">
        <div className="site-container"><ol className="max-w-4xl divide-y divide-[var(--color-border)] border-y border-[var(--color-border)]">
          {pillars.map((p, index) => {
            return (
              <FadeIn key={p.title.replace(/^\d+\.\s*/, "")}>
                <li className="grid grid-cols-[3rem_minmax(0,1fr)] gap-4 py-8 sm:grid-cols-[5rem_minmax(0,1fr)] sm:gap-6 sm:py-10">
                  <span aria-hidden="true" className="font-[family-name:var(--font-heading)] text-[2.75rem] leading-none text-[var(--color-gold)] tabular-nums sm:text-[3.5rem]">{index + 1}</span>
                  <div>
                    <h2 className="mb-3 text-[1.75rem] leading-tight text-[var(--color-primary)] sm:text-[2rem]">
                      {p.title.replace(/^\d+\.\s*/, "")}
                    </h2>
                    <p className="max-w-2xl text-[1.0625rem] leading-relaxed text-[var(--color-gray)]">
                      {p.text}
                    </p>
                  </div>
                </li>
              </FadeIn>
            );
          })}
        </ol></div>
      </section>

      {/* FAQ */}
      <section className="section-py bg-[var(--color-light)]">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionTitle title={t("faqTitle")} />
          <div className="space-y-4">
            {faqs.map((f, i) => (
              <details
                key={i}
                open={i === 0}
                className="motion-card bg-white rounded-2xl p-5 sm:p-6 border border-[var(--color-primary)]/10 group"
              >
                <summary className="flex items-center justify-between gap-4 cursor-pointer list-none font-[family-name:var(--font-heading)] font-medium text-[var(--color-dark)]">
                  {f.q}
                  <span
                    className="text-[var(--color-gold-text)] text-xl leading-none shrink-0 group-open:rotate-45"
                    aria-hidden="true"
                  >
                    +
                  </span>
                </summary>
                <p className="text-[var(--color-gray)] mt-3 leading-relaxed">
                  {f.a}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="section-py-sm">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <FadeIn>
            <p className="text-lg text-[var(--color-gray)] mb-6">
              {t("ctaText")}
            </p>
            <Link
              href="/new-muslims"
              className="inline-block px-8 py-3 bg-[var(--color-primary)] text-white font-semibold rounded-full hover:bg-[var(--color-dark)] transition-colors duration-200"
            >
              {t("ctaBtn")}
            </Link>
          </FadeIn>
        </div>
      </section>

      {/* Internal cross-linking */}
      <section className="section-py-sm bg-[var(--color-light)]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <FadeIn>
            <h2 className="text-2xl md:text-3xl font-[family-name:var(--font-heading)] font-medium text-[var(--color-dark)] mb-8 text-center">
              {t("exploreTitle")}
            </h2>
          </FadeIn>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {explore.map((card) => (
              <Link key={card.href} href={card.href} className="block h-full">
                <div className="motion-card bg-white border border-gray-100 rounded-2xl p-6 h-full">
                  <h3 className="text-lg font-[family-name:var(--font-heading)] font-medium mb-2 text-[var(--color-dark)]">
                    {card.title}
                  </h3>
                  <p className="text-[var(--color-gray)] text-sm leading-relaxed">
                    {card.text}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
