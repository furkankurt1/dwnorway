"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import Image from "next/image";
import { siteConfig } from "@/config/site";
import { dawahMedia, type PhotoCity } from "@/config/media";
import Breadcrumb from "@/components/Breadcrumb";
import PhotoFrame from "@/components/PhotoFrame";
import { HiArrowRight } from "react-icons/hi";

const regionalPhotos: Record<string, PhotoCity | undefined> = { oslo: "oslo", ostfold: "fredrikstad", rogaland: "stavanger", trondelag: "trondheim", troms: "tromso" };

export default function OurTeamPage() {
  const t = useTranslations("team");
  const nav = useTranslations("nav");
  const roles = useTranslations("roles");
  const media = useTranslations("refreshMedia");

  return <>
    <Breadcrumb items={[{ label: nav("dawahNorway"), href: "/about-us" }, { label: t("title") }]} />
    <section className="bg-[var(--color-surface)] px-5 py-12 sm:px-8 md:py-16">
      <div className="mx-auto max-w-6xl">
        <p className="mb-4 text-sm font-semibold text-[var(--color-gold-text)]">{media("teamEyebrow")}</p>
        <h1 className="max-w-3xl text-[clamp(2.5rem,5.5vw,4.25rem)] font-normal leading-[1.04] text-[var(--color-primary)]">{t("title")}</h1>
        <p className="mt-5 max-w-2xl text-lg leading-relaxed text-[var(--color-gray)]">{t("intro")}</p>
        <p className="mt-5 max-w-2xl text-sm leading-relaxed text-[var(--color-gray)]">{t("saturdayNote")}</p>
      </div>
    </section>
    <section id="regional-teams" className="scroll-mt-28 px-5 py-12 sm:px-8 md:py-16">
      <div className="mx-auto max-w-6xl">
        <h2 className="mb-7 text-2xl font-medium text-[var(--color-dark)] md:text-3xl">{media("regionalTitle")}</h2>
        <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
          {siteConfig.fylkeTeams.map((region) => {
            const city = regionalPhotos[region.key];
            const photo = city ? dawahMedia.cities[city][0] : null;
            return <article key={region.key} className="motion-card overflow-hidden rounded-xl border border-[var(--color-primary)]/15 bg-white">
              {photo && <figure>
                <PhotoFrame className="relative aspect-[4/3] overflow-hidden bg-[var(--color-light)]"><Image src={photo.src} alt={media(photo.altKey)} fill sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw" className="photo-image object-cover" style={{ objectPosition: photo.objectPosition }} priority={region.key === "oslo"} /></PhotoFrame>
                <figcaption className="px-5 pt-4 text-xs leading-relaxed text-[var(--color-gray)]">{media(photo.captionKey)}</figcaption>
              </figure>}
              <div className={`p-5 ${photo ? "pt-3" : "flex min-h-full flex-col justify-center bg-[var(--color-light)] py-8"}`}>
                <p className="mb-2 flex items-center gap-2 text-xs font-semibold text-[var(--color-gold-text)]">{media("regionalLabel")}</p>
                <h3 className="text-2xl font-medium text-[var(--color-primary)]">{t(`fylke_${region.key}`)}</h3>
                <p className="mt-3 text-sm leading-relaxed text-[var(--color-gray)]">{media(`regionDescriptions.${region.key}`)}</p>
                <Link href={city && city !== "fredrikstad" ? `/${city}` as "/" : "/contact-us"} className="mt-5 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[var(--color-primary)] underline decoration-[var(--color-primary)]/30 underline-offset-4 hover:decoration-[var(--color-primary)]">{city && city !== "fredrikstad" ? media("localInformation") : nav("contactUs")}<HiArrowRight aria-hidden="true" /></Link>
              </div>
            </article>;
          })}
        </div>
      </div>
    </section>
    {/* Named people stay visible for the existing Person structured data.
        A missing portrait is compact text, never an invented face. */}
    <section className="border-y border-[var(--color-primary)]/10 bg-[var(--color-surface)] px-5 py-12 sm:px-8">
      <div className="mx-auto max-w-6xl md:grid md:grid-cols-[1fr_2fr] md:gap-12">
        <div><h2 className="text-2xl font-medium text-[var(--color-dark)] md:text-3xl">{t("coreTitle")}</h2><p className="mt-4 max-w-sm leading-relaxed text-[var(--color-gray)]">{media("coreIntro")}</p></div>
        <div className="mt-7 grid gap-x-7 sm:grid-cols-2 md:mt-0">
          {siteConfig.team.map((member) => <article key={member.name} className="flex min-h-24 items-center gap-4 border-b border-[var(--color-primary)]/15 py-5">
            {member.image && <PhotoFrame className="relative h-16 w-16 shrink-0 overflow-hidden rounded-full"><Image src={member.image} alt={media("portrait", { name: member.name })} fill sizes="64px" className="photo-image object-cover" style={{ objectPosition: member.imagePosition ?? "top" }} /></PhotoFrame>}
            <div><h3 className="text-lg font-medium text-[var(--color-dark)]">{member.name}</h3><p className="mt-1 text-sm text-[var(--color-gray)]">{roles(member.roleKey)}</p></div>
          </article>)}
        </div>
      </div>
    </section>
    <section className="px-5 py-12 sm:px-8">
      <div className="mx-auto max-w-6xl"><h2 className="mb-6 text-2xl font-medium text-[var(--color-dark)]">{t("citiesTitle")}</h2><div className="flex flex-wrap gap-3">{siteConfig.cityPageList.map((city) => <Link key={city.slug} href={`/${city.slug}` as "/"} className="rounded-full border border-[var(--color-primary)]/20 px-5 py-3 font-medium text-[var(--color-primary)] transition-colors hover:bg-[var(--color-primary)] hover:text-white">{city.name}</Link>)}</div></div>
    </section>
    <section className="bg-[var(--color-primary)] px-5 py-12 text-white sm:px-8 md:py-16"><div className="mx-auto max-w-6xl md:flex md:items-center md:justify-between md:gap-10"><div className="max-w-2xl"><h2 className="text-3xl font-medium">{t("joinTitle")}</h2><p className="mt-4 leading-relaxed text-white/85">{t("joinText")}</p></div><Link href="/contact-us" className="mt-6 inline-flex shrink-0 items-center gap-3 rounded-full bg-[var(--color-surface)] px-7 py-3.5 font-semibold text-[var(--color-primary)] hover:bg-white md:mt-0">{t("joinCta")}<HiArrowRight aria-hidden="true" /></Link></div></section>
  </>;
}
