"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import PageIntro from "@/components/ui/PageIntro";
import StaggerChildren, {
  StaggerItem,
} from "@/components/animations/StaggerChildren";
import HoverCard from "@/components/ui/HoverCard";
import IconBadge from "@/components/ui/IconBadge";
import { FaGraduationCap, FaHandsHelping, FaUserShield } from "react-icons/fa";
import Breadcrumb from "@/components/Breadcrumb";

export default function OurMissionPage() {
  const t = useTranslations("mission");
  const nav = useTranslations("nav");
  const newMuslims = useTranslations("newMuslims");
  const quran = useTranslations("refreshFlows.quran");
  const support = useTranslations("supportDawah");

  const pillars = [
    { icon: FaGraduationCap, title: t("educationTitle"), text: t("educationText"), href: "/contact-us?topic=mentor#contact-form", action: newMuslims("shahadaCtaBtn") },
    { icon: FaHandsHelping, title: t("outreachTitle"), text: t("outreachText"), href: "/free-quran", action: quran("request") },
    { icon: FaUserShield, title: t("counselingTitle"), text: t("counselingText"), href: "/contact-us?topic=volunteer#contact-form", action: support("how2Cta") },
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
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <StaggerChildren className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {pillars.map((pillar) => (
              <StaggerItem key={pillar.title}>
                <HoverCard
                  hover={false}
                  className="bg-[var(--color-light)] rounded-2xl p-6 sm:p-8 md:p-10 text-center h-full flex flex-col items-center"
                >
                  <IconBadge icon={pillar.icon} size="lg" className="mx-auto mb-6" />
                  <h2 className="text-xl font-[family-name:var(--font-heading)] font-semibold mb-4">
                    {pillar.title}
                  </h2>
                  <p className="text-[var(--color-gray)] leading-relaxed grow">{pillar.text}</p>
                  <Link href={pillar.href} className="text-link mt-5 min-h-11">
                    {pillar.action}<span aria-hidden="true">→</span>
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
