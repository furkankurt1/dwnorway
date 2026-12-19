"use client";

import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { HiArrowRight } from "react-icons/hi";
import { Link } from "@/i18n/navigation";
import { ButtonLink } from "@/components/ui/Button";
import VideoStories from "@/components/VideoStories";
import PhotoRail from "@/components/PhotoRail";
import PhotoFrame from "@/components/PhotoFrame";
import HeroPhotoSlideshow from "@/components/HeroPhotoSlideshow";
import TypewriterHeadline from "@/components/TypewriterHeadline";
import ImpactStats from "@/components/ImpactStats";
import QuranRef from "@/components/QuranRef";
import { siteConfig } from "@/config/site";
import { dawahMedia } from "@/config/media";

export default function HomePage() {
  const r = useTranslations("refresh");
  const t = useTranslations("home");
  const hero = useTranslations("hero");
  const nav = useTranslations("nav");
  const media = useTranslations("refreshMedia");
  const locale = useLocale();
  const paths = [
    { href: "/what-is-islam", title: r("learnTitle"), text: r("learnText"), photo: dawahMedia.learning[1] },
    { href: "/new-muslims", title: r("newTitle"), text: r("newText"), photo: dawahMedia.people[0] },
    { href: "/free-quran", title: r("quranTitle"), text: r("quranText"), photo: dawahMedia.quran[1] },
  ];
  const stats = [
    { value: siteConfig.stats.qurans, label: t("statsQurans") },
    { value: siteConfig.stats.literature, label: t("statsLiterature") },
    { value: siteConfig.stats.converts, label: t("statsConverts") },
    { value: siteConfig.stats.cities, label: t("statsCities") },
  ];
  const photos = dawahMedia.community;
  return (
    <>
      {/* Phones: the slideshow becomes the full-bleed background and the text sits
          at the bottom, so the hero is exactly one screen tall. md+: two columns. */}
      <section className="hero-home band-night lattice overflow-hidden">
        <div className="site-container grid min-h-[calc(100svh-73px)] grid-cols-1 content-end gap-10 pb-[max(2rem,env(safe-area-inset-bottom))] pt-24 md:content-center md:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] md:items-center md:gap-12 md:py-[clamp(2rem,6svh,4.5rem)] lg:gap-20">
          <div className="max-w-2xl">
            <p className="eyebrow mb-[clamp(1rem,2.5svh,1.5rem)]">{r("brand")} · {r("heroSince")}</p>
            <TypewriterHeadline className="display-heading text-[clamp(2.6rem,min(5.6vw,8.5svh),5.25rem)] leading-[1] text-white" label={r("heroTitle").replace("\n", " ")} lead={r("heroLead")} words={r.raw("heroWords") as string[]} />
            <p className="speakable-intro mt-[clamp(1.25rem,3svh,1.75rem)] max-w-[34rem] text-lg leading-relaxed text-white/80 md:text-[clamp(1.0625rem,2.4svh,1.25rem)]">{r("heroIntro")}</p>
            <div className="mt-[clamp(1.5rem,4svh,2.25rem)] grid gap-3 sm:flex sm:flex-wrap">
              <ButtonLink href="/what-is-islam" variant="accent" size="lg" className="w-full sm:w-auto">{r("heroPrimary")}<HiArrowRight aria-hidden="true" /></ButtonLink>
              <ButtonLink href="/free-quran" variant="outlineLight" size="lg" className="w-full sm:w-auto">{r("heroSecondary")}</ButtonLink>
            </div>
            <p className="mt-[clamp(1rem,3svh,1.5rem)] max-w-md text-[0.9375rem] leading-relaxed text-white/60">{r("heroNote")}</p>
          </div>
          <div className="hero-media"><HeroPhotoSlideshow /></div>
        </div>
      </section>

      <section className="site-container section-py">
        <div className="grid gap-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)] md:items-end md:gap-12">
          <div>
            <p className="eyebrow mb-4">{r("startEyebrow")}</p>
            <h2 className="text-[clamp(2rem,3.6vw,2.75rem)] leading-[1.1] text-[var(--color-primary)]">{r("startTitle")}</h2>
          </div>
          <div className="flex flex-wrap gap-x-6 gap-y-2 text-[0.9375rem] md:justify-end md:pb-2">
            {[["/why-islam", nav("whyIslam")], ["/who-is-muhammad", nav("whoIsMuhammad")], ["/five-pillars", nav("fivePillars")]].map(([href, label]) => <Link href={href} key={href} className="text-link py-1">{label}</Link>)}
          </div>
        </div>
        <div className="mt-10 grid grid-cols-[repeat(auto-fit,minmax(min(100%,17rem),1fr))] gap-4 md:gap-5">
          {paths.map(({ href, title, text, photo }) => (
            <Link href={href} key={href} className="motion-card group flex flex-col overflow-hidden rounded-3xl border border-[var(--color-border)] bg-white">
              <div className="relative aspect-[16/10] overflow-hidden bg-[var(--color-light)]">
                <Image src={photo.src} alt="" aria-hidden="true" fill sizes="(max-width: 767px) 100vw, 33vw" className="photo-image object-cover" style={{ objectPosition: photo.objectPosition }} />
              </div>
              <div className="flex flex-1 flex-col p-6 md:p-7">
                <h3 className="flex items-start justify-between gap-4 text-[1.625rem] leading-tight text-[var(--color-primary)]"><span>{title}</span><HiArrowRight aria-hidden="true" className="motion-card-arrow mt-2 shrink-0 text-[var(--color-gold-text)] transition-transform duration-200 group-hover:translate-x-1" size={20} /></h3>
                <p className="mt-3 flex-1 leading-relaxed text-[var(--color-gray)]">{text}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="bg-[var(--color-light)]">
        <div className="site-container section-py">
          <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
            <div>
              <p className="eyebrow mb-4">{r("communityEyebrow")}</p>
              <h2 className="display-heading whitespace-pre-line text-[clamp(2.25rem,4.4vw,3.5rem)] leading-[1.05] text-[var(--color-primary)]">{r("communityTitle")}</h2>
            </div>
            <p className="max-w-md leading-relaxed text-[var(--color-gray)]">{r("communityIntro")}</p>
          </div>
          <div className="mt-10 grid grid-cols-2 gap-4 md:grid-cols-[1.25fr_1fr_1fr] md:gap-5">
            {photos.map((photo, index) => (
              <figure key={photo.id} className={index === 0 ? "col-span-2 md:col-span-1" : ""}>
                <PhotoFrame className={`relative overflow-hidden rounded-2xl ${index === 0 ? "aspect-[4/3] md:aspect-[4/5]" : "aspect-[4/5]"}`}>
                  <Image src={photo.src} alt={media(photo.altKey)} fill sizes="(max-width: 767px) 100vw, 33vw" className="photo-image object-cover" style={{ objectPosition: photo.objectPosition }} />
                </PhotoFrame>
                <figcaption className="mt-3 text-sm leading-relaxed text-[var(--color-gray)]">{media(photo.captionKey)}</figcaption>
              </figure>
            ))}
          </div>
          <Link href="/gallery" className="text-link mt-8 inline-flex min-h-11 items-center gap-2">{t("viewGallery")}<HiArrowRight aria-hidden="true" /></Link>
        </div>
      </section>

      <VideoStories />

      <section className="site-container section-py">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-20">
          <div>
            <h2 className="display-heading whitespace-pre-line text-[clamp(2.25rem,4.4vw,3.5rem)] leading-[1.05] text-[var(--color-primary)]">{r("storyTitle")}</h2>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-[var(--color-gray)]">{r("storyText")}</p>
            <Link href="/about-us/our-team" className="text-link mt-6 inline-flex min-h-11 items-center gap-2">{r("storyLink")}<HiArrowRight aria-hidden="true" /></Link>
          </div>
          <ImpactStats stats={stats} locale={locale} footnote={t("statsSince")} />
        </div>
        <div className="mt-16 border-t border-[var(--color-border)] pt-10 md:mt-20">
          <div className="flex flex-col gap-2 md:flex-row md:items-baseline md:justify-between md:gap-6"><h3 className="text-[1.75rem] leading-tight text-[var(--color-primary)]">{r("placesTitle")}</h3><p className="max-w-xl text-[var(--color-gray)]">{r("placesText")}</p></div>
          <div className="mt-7"><PhotoRail /></div>
          <div className="mt-5 flex flex-wrap items-center gap-2">{siteConfig.cityPageList.filter(city => ["bergen", "kristiansand"].includes(city.slug)).map(city => <Link key={city.slug} href={`/${city.slug}`} className="inline-flex min-h-11 items-center gap-3 rounded-full border border-[var(--color-border)] bg-white px-5 font-semibold text-[var(--color-primary)] transition-colors duration-150 hover:border-[var(--color-primary)]">{city.name}<HiArrowRight aria-hidden="true" size={16} /></Link>)}
            <Link href="/about-us/our-team#regional-teams" className="text-link ml-2 inline-flex min-h-11 items-center">{r("placesLink")}</Link>
          </div>
        </div>
      </section>

      <section className="band-night lattice overflow-hidden">
        <div className="site-container grid grid-cols-1 gap-9 py-16 md:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] md:items-end md:gap-12 md:py-24">
          <div><p className="eyebrow mb-5">{r("supportEyebrow")}</p><h2 className="display-heading max-w-2xl text-[clamp(2.25rem,4.6vw,3.75rem)] leading-[1.04] text-white">{r("supportTitle")}</h2><p className="mt-6 max-w-xl text-lg leading-relaxed text-white/75">{r("supportText")}</p></div>
          <div className="flex flex-col items-start gap-4 md:items-end"><ButtonLink href="/donate" variant="accent" size="lg">{r("supportPrimary")}<HiArrowRight aria-hidden="true" /></ButtonLink><Link href="/contact-us?topic=volunteer#contact-form" className="inline-flex min-h-11 items-center gap-2 font-semibold text-white underline decoration-white/35 underline-offset-[6px] transition-colors hover:decoration-white">{r("supportSecondary")}<HiArrowRight aria-hidden="true" /></Link></div>
        </div>
      </section>

      <section className="site-container section-py">
        <figure className="mx-auto max-w-3xl text-center">
          <figcaption className="eyebrow mb-6 justify-center">{r("quoteTitle")}</figcaption>
          <blockquote className="display-heading text-[clamp(1.6rem,3vw,2.4rem)] italic leading-[1.35] text-[var(--color-primary)]">“{hero("quran")}”</blockquote>
          <p className="mt-6 text-sm text-[var(--color-gray)]"><QuranRef>{hero("quranRef")}</QuranRef></p>
        </figure>
      </section>
    </>
  );
}
