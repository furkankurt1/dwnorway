"use client";

import { useTranslations } from "next-intl";
import FadeIn from "@/components/animations/FadeIn";
import PageIntro from "@/components/ui/PageIntro";
import { ButtonLink } from "@/components/ui/Button";
import Breadcrumb from "@/components/Breadcrumb";

export default function OurVisionPage() {
  const t = useTranslations("vision");
  const nav = useTranslations("nav");

  return (
    <>
      <Breadcrumb
        items={[
          { label: nav("aboutUs"), href: "/about-us" },
          { label: nav("ourVision") },
        ]}
      />

      <PageIntro eyebrow={nav("aboutUs")} title={t("title")} description={t("statement")} />

      {/* Introduction */}
      <section className="section-py">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <FadeIn>
            <p className="text-[var(--color-gray)] text-lg leading-relaxed">
              {t("intro")}
            </p>
          </FadeIn>
        </div>
      </section>

      {/* Impact */}
      <section className="section-py-sm bg-[var(--color-light)]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <FadeIn>
            <h2 className="text-3xl md:text-4xl font-[family-name:var(--font-heading)] font-semibold mb-6">
              {t("impactTitle")}
            </h2>
          </FadeIn>
          <FadeIn delay={0.15}>
            <p className="text-[var(--color-gray)] text-lg leading-relaxed">
              {t("impactText")}
            </p>
          </FadeIn>
        </div>
      </section>

      {/* Strategic Priorities */}
      <section className="section-py">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <FadeIn>
            <h2 className="text-3xl md:text-4xl font-[family-name:var(--font-heading)] font-semibold mb-10">
              {t("prioritiesTitle")}
            </h2>
          </FadeIn>
          <ul className="space-y-4 text-left max-w-2xl mx-auto">
            {[t("priority1"), t("priority2"), t("priority3")].map((priority, i) => (
              <li key={i} className="motion-card flex items-start gap-4 bg-[var(--color-light)] p-5 rounded-xl">
                  <span className="w-2.5 h-2.5 mt-2 rounded-full bg-[var(--color-gold)] shrink-0" />
                  <span className="text-[var(--color-gray)] text-base md:text-lg leading-relaxed">
                    {priority}
                  </span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* CTA */}
      <section className="section-py-sm bg-[var(--color-primary)]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <FadeIn>
            <p className="text-white text-xl mb-8">{t("cta")}</p>
            <div className="flex flex-wrap justify-center gap-4">
              <ButtonLink href="/donate" variant="white">
                {nav("donate")}
              </ButtonLink>
              <ButtonLink href="/contact-us" variant="white">
                {nav("contactUs")}
              </ButtonLink>
            </div>
          </FadeIn>
        </div>
      </section>
    </>
  );
}
