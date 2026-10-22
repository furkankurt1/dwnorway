"use client";

import { useTranslations } from "next-intl";
import Breadcrumb from "@/components/Breadcrumb";
import ArticleMeta from "@/components/ArticleMeta";
import NorwayResources from "@/components/NorwayResources";
import { CONTENT_LAST_UPDATED } from "@/config/content-dates";
import PageIntro from "@/components/ui/PageIntro";
import { ButtonLink } from "@/components/ui/Button";
import { Link } from "@/i18n/navigation";
import { siteConfig } from "@/config/site";

export default function NewMuslimsPage() {
  const t = useTranslations("newMuslims");
  const nav = useTranslations("nav");
  const r = useTranslations("refreshFlows.newMuslims");

  const groups = [
    {
      key: "begin",
      links: [
        { key: "shahada", href: "#shahada" },
        { key: "belief", href: "/why-islam" },
        { key: "prophet", href: "/who-is-muhammad" },
      ],
    },
    {
      key: "learn",
      links: [
        { key: "prayer", href: "/contact-us?topic=mentor#contact-form" },
        { key: "course", href: siteConfig.newMuslimResources.course, external: true },
        { key: "read", href: siteConfig.newMuslimResources.quran, external: true },
      ],
    },
    {
      key: "connect",
      links: [
        { key: "mentor", href: "/contact-us?topic=mentor#contact-form" },
        { key: "quran", href: "/free-quran" },
        { key: "mat", href: "/contact-us?topic=prayer-mat#contact-form" },
      ],
    },
  ];

  return (
    <>
      <Breadcrumb items={[{ label: nav("newMuslims") }]} />
      <PageIntro eyebrow={r("eyebrow")} title={r("title")} description={t("intro")}>
        <div className="flex flex-wrap gap-4 items-center mt-7">
          <ButtonLink href="/contact-us?topic=mentor#contact-form">{t("shahadaCtaBtn")}</ButtonLink>
          <a href="#shahada" className="font-semibold text-[var(--color-primary)] underline underline-offset-4">{r("shahadaLink")}</a>
        </div>
        <div className="mt-6 [&_p]:justify-start"><ArticleMeta updated={CONTENT_LAST_UPDATED["/new-muslims"]} /></div>
      </PageIntro>

      <section className="px-4 sm:px-6 py-12 md:py-16">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-2xl sm:text-3xl font-[family-name:var(--font-heading)] font-semibold text-[var(--color-dark)] mb-3">{r("guideTitle")}</h2>
          <p className="text-[var(--color-gray)] mb-8 max-w-2xl leading-relaxed">{r("guideIntro")}</p>
          <div className="grid md:grid-cols-3 gap-8 md:gap-10">
            {groups.map(({ key, links }, index) => (
              <div key={key} className="border-t-2 border-[var(--color-primary)] pt-5">
                <p className="text-xs tracking-[0.16em] text-[var(--color-gold-text)] font-semibold mb-3">0{index + 1}</p>
                <h3 className="font-[family-name:var(--font-heading)] text-xl font-semibold text-[var(--color-dark)] mb-2">{r(`${key}Title`)}</h3>
                <p className="text-sm text-[var(--color-gray)] leading-relaxed mb-5">{r(`${key}Text`)}</p>
                <ul className="divide-y divide-[var(--color-border)]">
                  {links.map(({ key: linkKey, href, ...options }) => {
                    const external = "external" in options && options.external;
                    const body = <><span className="font-semibold text-[var(--color-primary)] flex justify-between gap-3">{r(`${linkKey}Title`)}<span aria-hidden="true">{external ? "↗" : "→"}</span></span><span className="block text-sm text-[var(--color-gray)] leading-relaxed mt-1.5">{r(`${linkKey}Text`)}</span></>;
                    return <li key={linkKey}>{external ? <a href={href} target="_blank" rel="noopener noreferrer" className="block py-4 hover:underline underline-offset-4">{body}</a> : href.startsWith("#") ? <a href={href} className="block py-4 hover:underline underline-offset-4">{body}</a> : <Link href={href} className="block py-4 hover:underline underline-offset-4">{body}</Link>}</li>;
                  })}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="shahada" className="bg-[var(--color-light)] px-4 sm:px-6 py-14 md:py-20 scroll-mt-28">
        <div className="max-w-6xl mx-auto grid lg:grid-cols-[1fr_1.2fr] gap-8 lg:gap-14 items-start">
          <div>
            <p className="text-xs uppercase tracking-[0.16em] font-semibold text-[var(--color-gold-text)] mb-3">{r("shahadaEyebrow")}</p>
            <h2 className="text-3xl font-[family-name:var(--font-heading)] font-semibold text-[var(--color-dark)] mb-5">{t("shahadaTitle")}</h2>
            <p className="text-[var(--color-gray)] leading-relaxed">{t("shahadaIntro")}</p>
          </div>
          <div className="motion-card bg-white rounded-2xl p-6 sm:p-9 border border-[var(--color-border)]">
            <p lang="ar" dir="rtl" className="text-3xl md:text-4xl leading-loose text-[var(--color-dark)] mb-6">{t("shahadaArabic")}</p>
            <p className="text-base italic text-[var(--color-gold-text)] leading-relaxed mb-4">{t("shahadaTransliteration")}</p>
            <p className="text-[var(--color-gray)] leading-relaxed">{t("shahadaMeaning")}</p>
            <div className="border-t border-[var(--color-border)] pt-5 mt-6">
              <p className="text-sm text-[var(--color-gray)] mb-4">{t("shahadaCtaText")}</p>
              <Link href="/contact-us?topic=mentor#contact-form" className="font-semibold text-[var(--color-primary)] underline underline-offset-4">{t("shahadaCtaBtn")} <span aria-hidden="true">→</span></Link>
            </div>
          </div>
        </div>
      </section>

      <section className="px-4 sm:px-6 py-14 md:py-20">
        <div className="max-w-6xl mx-auto grid lg:grid-cols-[1fr_1.2fr] gap-8 lg:gap-14">
          <div>
            <h2 className="text-3xl font-[family-name:var(--font-heading)] font-semibold text-[var(--color-dark)] mb-5">{t("norwayTitle")}</h2>
            <p className="text-[var(--color-gray)] leading-relaxed">{t("norwayIntro")}</p>
          </div>
          <ol className="divide-y divide-[var(--color-border)] border-y border-[var(--color-border)]">
            {[1, 2, 3, 4].map((step) => <li key={step} className="flex gap-4 py-5"><span className="text-[var(--color-gold-text)] font-semibold tabular-nums">0{step}</span><p className="text-[var(--color-gray)] leading-relaxed">{t(`norwayStep${step}`)}</p></li>)}
          </ol>
        </div>
      </section>

      <NorwayResources />

      <section className="bg-[var(--color-light)] px-4 sm:px-6 py-14">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-3xl font-[family-name:var(--font-heading)] font-semibold text-[var(--color-dark)] mb-7">{t("faqTitle")}</h2>
          <div className="divide-y divide-[var(--color-border)] border-y border-[var(--color-border)]">
            {[1, 2, 3, 4, 5].map((item) => <details key={item} className="group py-5"><summary className="cursor-pointer font-semibold text-[var(--color-dark)] list-none flex items-center justify-between gap-4"><span>{t(`faqQ${item}`)}</span><span aria-hidden="true" className="text-[var(--color-primary)] group-open:rotate-45 transition-transform text-xl">+</span></summary><p className="text-[var(--color-gray)] leading-relaxed mt-3">{t(`faqA${item}`)}</p></details>)}
          </div>
          <div className="mt-8"><Link href="/about-us" className="font-semibold text-[var(--color-primary)] underline underline-offset-4">{t("exploreAbout")} <span aria-hidden="true">→</span></Link></div>
        </div>
      </section>
    </>
  );
}
