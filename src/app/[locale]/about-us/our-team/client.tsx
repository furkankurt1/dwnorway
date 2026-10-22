"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import Image from "next/image";
import { siteConfig } from "@/config/site";
import { dawahMedia, type PhotoCity } from "@/config/media";
import Breadcrumb from "@/components/Breadcrumb";
import PhotoFrame from "@/components/PhotoFrame";
import { HiArrowRight, HiLocationMarker } from "react-icons/hi";

const regionalPhotos: Record<string, PhotoCity | undefined> = { oslo: "oslo", ostfold: "fredrikstad", rogaland: "stavanger", trondelag: "trondheim", troms: "tromso" };

export default function OurTeamPage() {
  const t = useTranslations("team");
  const nav = useTranslations("nav");
  const roles = useTranslations("roles");
  const media = useTranslations("refreshMedia");

  return <>
    <Breadcrumb items={[{ label: nav("dawahNorway"), href: "/about-us" }, { label: t("title") }]} />
    <section className="bg-[#faf8f3] px-5 py-12 sm:px-8 md:py-16">
      <div className="mx-auto max-w-6xl">
        <p className="mb-4 text-sm font-semibold uppercase tracking-[0.16em] text-[#7a5316]">{media("teamEyebrow")}</p>
        <h1 className="max-w-3xl text-4xl font-bold tracking-tight text-[#1a2421] md:text-6xl">{t("title")}</h1>
        <p className="mt-5 max-w-2xl text-lg leading-relaxed text-[#52605a]">{t("intro")}</p>
        <p className="mt-5 max-w-2xl text-sm leading-relaxed text-[#52605a]">{t("saturdayNote")}</p>
      </div>
    </section>
    <section id="regional-teams" className="scroll-mt-28 px-5 py-12 sm:px-8 md:py-16">
      <div className="mx-auto max-w-6xl">
        <h2 className="mb-7 text-2xl font-semibold text-[#1a2421] md:text-3xl">{media("regionalTitle")}</h2>
        <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
          {siteConfig.fylkeTeams.map((region) => {
            const city = regionalPhotos[region.key];
            const photo = city ? dawahMedia.cities[city][0] : null;
            return <article key={region.key} className="motion-card overflow-hidden rounded-xl border border-[#183d35]/15 bg-white">
              {photo && <figure>
                <PhotoFrame className="relative aspect-[4/3] overflow-hidden bg-[#eae9e2]"><Image src={photo.src} alt={media(photo.altKey)} fill sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw" className="photo-image object-cover" style={{ objectPosition: photo.objectPosition }} priority={region.key === "oslo"} /></PhotoFrame>
                <figcaption className="px-5 pt-4 text-xs leading-relaxed text-[#52605a]">{media(photo.captionKey)}</figcaption>
              </figure>}
              <div className={`p-5 ${photo ? "pt-3" : "flex min-h-full flex-col justify-center bg-[#edf1eb] py-8"}`}>
                <p className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#7a5316]"><HiLocationMarker size={15} aria-hidden="true" />{media("regionalLabel")}</p>
                <h3 className="text-2xl font-semibold text-[#183d35]">{t(`fylke_${region.key}`)}</h3>
                <p className="mt-3 text-sm leading-relaxed text-[#52605a]">{media(`regionDescriptions.${region.key}`)}</p>
                <Link href={city && city !== "fredrikstad" ? `/${city}` as "/" : "/contact-us"} className="mt-5 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[#183d35] underline decoration-[#183d35]/30 underline-offset-4 hover:decoration-[#183d35]">{city && city !== "fredrikstad" ? media("localInformation") : nav("contactUs")}<HiArrowRight aria-hidden="true" /></Link>
              </div>
            </article>;
          })}
        </div>
      </div>
    </section>
    {/* Named people stay visible for the existing Person structured data.
        A missing portrait is compact text, never an invented face. */}
    <section className="border-y border-[#183d35]/10 bg-[#faf8f3] px-5 py-12 sm:px-8">
      <div className="mx-auto max-w-6xl md:grid md:grid-cols-[1fr_2fr] md:gap-12">
        <div><h2 className="text-2xl font-semibold text-[#1a2421] md:text-3xl">{t("coreTitle")}</h2><p className="mt-4 max-w-sm leading-relaxed text-[#52605a]">{media("coreIntro")}</p></div>
        <div className="mt-7 grid gap-x-7 sm:grid-cols-2 md:mt-0">
          {siteConfig.team.map((member) => <article key={member.name} className="flex min-h-24 items-center gap-4 border-b border-[#183d35]/15 py-5">
            {member.image && <PhotoFrame className="relative h-16 w-16 shrink-0 overflow-hidden rounded-full"><Image src={member.image} alt={media("portrait", { name: member.name })} fill sizes="64px" className="photo-image object-cover" style={{ objectPosition: member.imagePosition ?? "top" }} /></PhotoFrame>}
            <div><h3 className="text-lg font-semibold text-[#1a2421]">{member.name}</h3><p className="mt-1 text-sm text-[#52605a]">{roles(member.roleKey)}</p></div>
          </article>)}
        </div>
      </div>
    </section>
    <section className="px-5 py-12 sm:px-8">
      <div className="mx-auto max-w-6xl"><h2 className="mb-6 text-2xl font-semibold text-[#1a2421]">{t("citiesTitle")}</h2><div className="flex flex-wrap gap-3">{siteConfig.cityPageList.map((city) => <Link key={city.slug} href={`/${city.slug}` as "/"} className="rounded-full border border-[#183d35]/20 px-5 py-3 font-medium text-[#183d35] transition-colors hover:bg-[#183d35] hover:text-white">{city.name}</Link>)}</div></div>
    </section>
    <section className="bg-[#183d35] px-5 py-12 text-white sm:px-8 md:py-16"><div className="mx-auto max-w-6xl md:flex md:items-center md:justify-between md:gap-10"><div className="max-w-2xl"><h2 className="text-3xl font-semibold">{t("joinTitle")}</h2><p className="mt-4 leading-relaxed text-white/85">{t("joinText")}</p></div><Link href="/contact-us" className="mt-6 inline-flex shrink-0 items-center gap-3 rounded-full bg-[#faf8f3] px-7 py-3.5 font-semibold text-[#183d35] hover:bg-white md:mt-0">{t("joinCta")}<HiArrowRight aria-hidden="true" /></Link></div></section>
  </>;
}
