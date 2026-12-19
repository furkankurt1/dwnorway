"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import PageIntro from "@/components/ui/PageIntro";
import StaggerChildren, {
  StaggerItem,
} from "@/components/animations/StaggerChildren";
import HoverCard from "@/components/ui/HoverCard";
import Image from "next/image";
import { dawahMedia } from "@/config/media";
import Breadcrumb from "@/components/Breadcrumb";

export default function OurMissionPage() {
  const t = useTranslations("mission");
  const nav = useTranslations("nav");
  const newMuslims = useTranslations("newMuslims");
  const quran = useTranslations("refreshFlows.quran");
  const support = useTranslations("supportDawah");
  const media = useTranslations("refreshMedia");
  const photo = (id: string) => [...dawahMedia.learning, ...dawahMedia.stands].find((item) => item.id === id)!;

  const pillars = [
    { photo: photo("foredrag-og-sporsmal-kveld"), title: t("educationTitle"), text: t("educationText"), href: "/contact-us?topic=mentor#contact-form", action: newMuslims("shahadaCtaBtn") },
    { photo: photo("informasjonsstand-i-solskinn"), title: t("outreachTitle"), text: t("outreachText"), href: "/free-quran", action: quran("request") },
    { photo: photo("stand-pa-torget"), title: t("counselingTitle"), text: t("counselingText"), href: "/contact-us?topic=volunteer#contact-form", action: support("how2Cta") },
  ];

  return (
    <>
      <Breadcrumb
        items={[
          { label: nav("aboutUs"), href: "/about-us" },
          { label: nav("ourMission") },
        ]}
      />

      <PageIntro eyebrow={nav("aboutUs")} title={t("title")} description={t("statement")} />

      {/* Three pillars */}
      <section className="section-py">
        <div className="site-container">
          <StaggerChildren className="grid grid-cols-1 gap-10 md:grid-cols-3 md:gap-6 lg:gap-8">
            {pillars.map((pillar) => (
              <StaggerItem key={pillar.title}>
                <HoverCard hover={false} className="flex h-full flex-col">
                  <div className="relative mb-6 aspect-[4/3] overflow-hidden rounded-3xl bg-[var(--color-light)]">
                    <Image src={pillar.photo.src} alt={media(pillar.photo.altKey)} fill sizes="(max-width: 767px) 100vw, 33vw" className="object-cover" style={{ objectPosition: pillar.photo.objectPosition }} />
                  </div>
                  <h2 className="mb-3 text-[1.75rem] leading-tight text-[var(--color-primary)]">
                    {pillar.title}
                  </h2>
                  <p className="grow text-[1.0625rem] leading-relaxed text-[var(--color-gray)]">{pillar.text}</p>
                  <Link href={pillar.href} className="text-link mt-5 min-h-11 self-start">
                    {pillar.action}<span className="motion-card-arrow" aria-hidden="true">→</span>
                  </Link>
                </HoverCard>
              </StaggerItem>
            ))}
          </StaggerChildren>
        </div>
      </section>
    </>
  );
}
