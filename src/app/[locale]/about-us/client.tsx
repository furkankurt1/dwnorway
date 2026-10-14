"use client";

import { useTranslations } from "next-intl";
import Image from "next/image";
import PhotoFrame from "@/components/PhotoFrame";
import { siteConfig } from "@/config/site";
import { dawahMedia } from "@/config/media";
import FadeIn from "@/components/animations/FadeIn";
import PageIntro from "@/components/ui/PageIntro";
import StaggerChildren, {
  StaggerItem,
} from "@/components/animations/StaggerChildren";
import HoverCard from "@/components/ui/HoverCard";
import SectionTitle from "@/components/ui/SectionTitle";
import { ButtonLink } from "@/components/ui/Button";
import Breadcrumb from "@/components/Breadcrumb";
import QuranRef from "@/components/QuranRef";

export default function AboutUsPage() {
  const t = useTranslations("about");
  const nav = useTranslations("nav");
  const tRoles = useTranslations("roles");
  const media = useTranslations("refreshMedia");
  const historyPhoto = dawahMedia.general[5];

  return (
    <>
      <Breadcrumb items={[{ label: nav("aboutUs") }]} />

      <PageIntro eyebrow={t("bismillah")} title={t("title")} description={t("intro")} />

      {/* History */}
      <section className="section-py">
        <div className="site-container grid items-center gap-8 md:grid-cols-2 lg:gap-16">
          <div><SectionTitle title={t("historyTitle")} className="mb-6" align="left" /><p className="text-lg leading-relaxed text-[var(--color-gray)]">{t("historyText")}</p></div>
          <figure><PhotoFrame className="relative aspect-[4/3] overflow-hidden rounded-xl"><Image src={historyPhoto.src} alt={media(historyPhoto.altKey)} fill sizes="(max-width: 767px) 100vw, 50vw" className="photo-image object-cover" style={{ objectPosition: historyPhoto.objectPosition }} /></PhotoFrame><figcaption className="mt-3 text-sm text-[var(--color-gray)]">{media(historyPhoto.captionKey)}</figcaption></figure>
        </div>
      </section>

      {/* Quran Verse */}
      <section className="section-py-sm bg-[var(--color-primary)]">
        <FadeIn>
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <blockquote className="text-white">
              <p className="text-xl md:text-2xl italic leading-relaxed mb-4">
                &ldquo;{t("quranVerse")}&rdquo;
              </p>
              <cite className="text-white/80 text-sm not-italic tracking-wider uppercase">
                — <QuranRef>{t("quranRef")}</QuranRef>
              </cite>
            </blockquote>
          </div>
        </FadeIn>
      </section>

      {/* Founders */}
      <section className="section-py bg-[var(--color-light)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionTitle title={t("foundersTitle")} />
          <StaggerChildren className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-4xl mx-auto">
            {siteConfig.team.map((member) => (
              <StaggerItem key={member.name}>
                <HoverCard hover={false} className="bg-white rounded-2xl p-5 h-full border border-[var(--color-primary)]/10 flex items-center gap-4">
                  {member.image ? (
                    <PhotoFrame className="relative w-16 h-16 shrink-0 rounded-full overflow-hidden bg-[var(--color-surface)]">
                      <Image src={member.image} alt={member.name} fill sizes="64px" className="photo-image object-cover" style={{ objectPosition: member.imagePosition ?? "top" }} />
                    </PhotoFrame>
                  ) : (
                    <span className="w-16 h-16 shrink-0 rounded-full bg-[var(--color-primary)]/8 text-[var(--color-primary)] flex items-center justify-center text-lg font-semibold" aria-hidden="true">
                      {member.name.split(" ").map((part) => part[0]).slice(0, 2).join("")}
                    </span>
                  )}
                  <div>
                  <h3 className="text-lg font-[family-name:var(--font-heading)] font-semibold mb-1">
                    {member.name}
                  </h3>
                  <p className="text-[var(--color-gold-text)] text-sm">
                    {tRoles(member.roleKey)}
                  </p>
                  </div>
                </HoverCard>
              </StaggerItem>
            ))}
          </StaggerChildren>
        </div>
      </section>

      {/* Mission/Vision Links */}
      <section className="section-py-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <FadeIn>
            <div className="flex flex-wrap justify-center gap-4">
              <ButtonLink href="/about-us/our-team" variant="primary">
                {nav("ourTeam")}
              </ButtonLink>
              <ButtonLink href="/about-us/our-mission" variant="secondary">
                {nav("ourMission")}
              </ButtonLink>
              <ButtonLink href="/about-us/our-vision" variant="secondary">
                {nav("ourVision")}
              </ButtonLink>
            </div>
          </FadeIn>
        </div>
      </section>
    </>
  );
}
