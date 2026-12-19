"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import FadeIn from "@/components/animations/FadeIn";
import StaggerChildren, {
  StaggerItem,
} from "@/components/animations/StaggerChildren";
import HoverCard from "@/components/ui/HoverCard";
import { ButtonLink } from "@/components/ui/Button";
import Breadcrumb from "@/components/Breadcrumb";
import ArticleMeta from "@/components/ArticleMeta";
import { CONTENT_LAST_UPDATED } from "@/config/content-dates";
import PageIntro from "@/components/ui/PageIntro";
import QuranRef from "@/components/QuranRef";

export default function WhyIslamPage() {
  const t = useTranslations("whyIslam");
  const nav = useTranslations("nav");

  const sections = [
    { title: t("s1Title"), text: t("s1Text") },
    { title: t("s2Title"), text: t("s2Text") },
    { title: t("s3Title"), text: t("s3Text") },
    { title: t("s4Title"), text: t("s4Text") },
    { title: t("s5Title"), text: t("s5Text") },
    { title: t("s6Title"), text: t("s6Text") },
    { title: t("s7Title"), text: t("s7Text") },
    { title: t("s8Title"), text: t("s8Text") },
  ];

  return (
    <>
      <Breadcrumb items={[{ label: nav("whyIslam") }]} />

      <PageIntro eyebrow={nav("learnIslam")} title={t("title")} description={t("intro")}>
        <ArticleMeta updated={CONTENT_LAST_UPDATED["/why-islam"]} tone="light" />
      </PageIntro>

      {/* Featured quote */}
      <section className="section-py-sm bg-[var(--color-light)]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <FadeIn>
            <blockquote className="text-2xl md:text-3xl italic text-[var(--color-dark)] font-[family-name:var(--font-heading)] leading-relaxed">
              &ldquo;{t("s1Quote")}&rdquo;
            </blockquote>
            <cite className="block mt-4 text-[var(--color-gold-text)] text-xs md:text-sm not-italic">
              — <QuranRef>{t("s1Ref")}</QuranRef>
            </cite>
          </FadeIn>
        </div>
      </section>

      {/* 8 Reasons */}
      <section className="section-py">
        <div className="site-container">
          <StaggerChildren className="grid grid-cols-1 gap-x-12 md:grid-cols-2">
            {sections.map((s) => (
              <StaggerItem key={s.title}>
                <HoverCard
                  hover={false} className="h-full border-t border-[var(--color-primary)]/15 py-8"
                >
                  <h2 className="mb-3 text-[1.75rem] leading-tight text-[var(--color-primary)]">
                    {s.title}
                  </h2>
                  <p className="text-[var(--color-gray)] leading-relaxed">{s.text}</p>
                </HoverCard>
              </StaggerItem>
            ))}
          </StaggerChildren>
        </div>
      </section>

      {/* CTA */}
      <section className="section-py-sm bg-[var(--color-primary)]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-white">
          <FadeIn>
            <h2 className="text-3xl md:text-4xl font-[family-name:var(--font-heading)] font-medium mb-4">
              {t("ctaTitle")}
            </h2>
            <p className="text-base md:text-lg mb-8 opacity-95">{t("ctaText")}</p>
            <ButtonLink href="/new-muslims" variant="white">
              {t("ctaBtn")}
            </ButtonLink>
          </FadeIn>
        </div>
      </section>

      {/* Internal cross-linking — keeps reader inside the topical cluster
          and gives Google a clear authority graph on Islam/Norway. */}
      <section className="section-py-sm bg-[var(--color-light)]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <FadeIn>
            <h2 className="text-2xl md:text-3xl font-[family-name:var(--font-heading)] font-medium text-[var(--color-dark)] mb-8 text-center">
              {t("exploreMoreTitle")}
            </h2>
          </FadeIn>
          <StaggerChildren className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              {
                href: "/free-quran" as const,
                title: t("exploreFreeQuran"),
                text: t("exploreFreeQuranText"),
              },
              {
                href: "/who-is-muhammad" as const,
                title: t("exploreMuhammad"),
                text: t("exploreMuhammadText"),
              },
              {
                href: "/new-muslims" as const,
                title: t("exploreNewMuslims"),
                text: t("exploreNewMuslimsText"),
              },
              {
                href: "/about-us" as const,
                title: t("exploreAbout"),
                text: t("exploreAboutText"),
              },
            ].map((card) => (
              <StaggerItem key={card.href}>
                <Link href={card.href} data-press className="block h-full">
                  <HoverCard className="bg-white border border-gray-100 rounded-2xl p-6 h-full">
                    <h3 className="text-lg font-[family-name:var(--font-heading)] font-medium mb-2 text-[var(--color-dark)]">
                      {card.title}
                    </h3>
                    <p className="text-[var(--color-gray)] text-sm leading-relaxed mb-4">
                      {card.text}
                    </p>
                    <span className="text-[var(--color-gold-text)] font-semibold text-sm link-animated">
                      →
                    </span>
                  </HoverCard>
                </Link>
              </StaggerItem>
            ))}
          </StaggerChildren>
        </div>
      </section>
    </>
  );
}
