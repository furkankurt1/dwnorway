"use client";

import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { HiArrowRight, HiOutlineBookOpen, HiOutlineHeart, HiOutlineUsers } from "react-icons/hi";
import { Link } from "@/i18n/navigation";
import { ButtonLink } from "@/components/ui/Button";
import VideoStories from "@/components/VideoStories";
import PhotoRail from "@/components/PhotoRail";
import PhotoFrame from "@/components/PhotoFrame";
import HeroPhotoSlideshow from "@/components/HeroPhotoSlideshow";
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
    { href: "/what-is-islam", title: r("learnTitle"), text: r("learnText"), icon: HiOutlineBookOpen },
    { href: "/new-muslims", title: r("newTitle"), text: r("newText"), icon: HiOutlineUsers },
    { href: "/free-quran", title: r("quranTitle"), text: r("quranText"), icon: HiOutlineHeart },
  ];
  const stats = [
    { value: siteConfig.stats.qurans, label: t("statsQurans") },
    { value: siteConfig.stats.literature, label: t("statsLiterature") },
    { value: siteConfig.stats.converts, label: t("statsConverts") },
    { value: siteConfig.stats.cities, label: t("statsCities") },
  ];
  const photos = dawahMedia.general.slice(0, 3);
  return (
    <>
      <section className="border-b border-[var(--color-border)]">
        <div className="site-container grid grid-cols-1 gap-8 py-9 md:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] md:items-center md:gap-12 md:py-14 lg:gap-20">
          <div className="max-w-2xl">
            <p className="eyebrow mb-5 flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <span className="font-[family-name:var(--font-heading)] text-xl tracking-[0.06em] sm:text-2xl">{r("brand")}</span>
              <span className="whitespace-nowrap">· {r("heroSince")}</span>
            </p>
            <h1 className="display-heading whitespace-pre-line text-[clamp(2.6rem,4.7vw,4.5rem)] leading-[1.08] text-[var(--color-primary)]">{r("heroTitle")}</h1>
            <p className="speakable-intro mt-6 max-w-lg text-lg leading-relaxed text-[var(--color-gray)] md:text-xl">{r("heroIntro")}</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <ButtonLink href="/what-is-islam" size="md">{r("heroPrimary")}<HiArrowRight aria-hidden="true" /></ButtonLink>
              <ButtonLink href="/free-quran" variant="secondary" size="md">{r("heroSecondary")}</ButtonLink>
            </div>
            <p className="mt-5 max-w-md text-sm leading-relaxed text-[var(--color-gray)]">{r("heroNote")}</p>
          </div>
          <HeroPhotoSlideshow />
        </div>
      </section>

      <section className="site-container section-py-sm">
        <p className="eyebrow mb-3">{r("startEyebrow")}</p>
        <h2 className="max-w-3xl text-2xl leading-snug md:text-3xl">{r("startTitle")}</h2>
        <div className="mt-7 grid grid-cols-[repeat(auto-fit,minmax(min(100%,16rem),1fr))] gap-4">
          {paths.map(({ href, title, text, icon: Icon }) => (
            <Link href={href} key={href} className="motion-card group rounded-lg border border-[var(--color-border)] bg-white p-6">
              <Icon className="motion-card-icon mb-5 text-[var(--color-primary)]" size={28} aria-hidden="true" />
              <h3 className="flex items-center justify-between gap-3 text-lg"><span className="min-w-0 flex-1">{title}</span><HiArrowRight aria-hidden="true" className="motion-card-arrow shrink-0 text-[var(--color-primary)]" /></h3>
              <p className="mt-3 leading-relaxed text-[var(--color-gray)]">{text}</p>
            </Link>
          ))}
        </div>
        <div className="mt-6 flex flex-wrap gap-x-7 gap-y-3 text-sm">
          {[["/why-islam", nav("whyIslam")], ["/who-is-muhammad", nav("whoIsMuhammad")], ["/five-pillars", nav("fivePillars")]].map(([href, label]) => <Link href={href} key={href} className="text-link py-1">{label}<span aria-hidden="true"> ↗</span></Link>)}
        </div>
      </section>

      <section className="border-y border-[var(--color-border)] bg-[var(--color-light)]">
        <div className="site-container section-py-sm">
          <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
            <div>
              <p className="eyebrow mb-3">{r("communityEyebrow")}</p>
              <h2 className="display-heading whitespace-pre-line text-4xl leading-tight text-[var(--color-primary)] md:text-5xl">{r("communityTitle")}</h2>
            </div>
            <p className="max-w-md leading-relaxed text-[var(--color-gray)]">{r("communityIntro")}</p>
          </div>
          <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-3 md:gap-6">
            {photos.map((photo, index) => (
              <figure key={photo.id} className={index === 0 ? "col-span-2 md:col-span-1" : ""}>
                <PhotoFrame className={`relative overflow-hidden rounded-lg ${index === 0 ? "aspect-[4/3] md:aspect-[4/5]" : "aspect-[4/5]"}`}>
                  <Image src={photo.src} alt={media(photo.altKey)} fill sizes="(max-width: 767px) 100vw, 33vw" className="photo-image object-cover" style={{ objectPosition: photo.objectPosition }} />
                </PhotoFrame>
                <figcaption className="mt-3 text-sm leading-relaxed text-[var(--color-gray)]">{media(photo.captionKey)}</figcaption>
              </figure>
            ))}
          </div>
          <Link href="/gallery" className="text-link mt-6 inline-flex min-h-11 items-center gap-2">{t("viewGallery")}<HiArrowRight aria-hidden="true" /></Link>
        </div>
      </section>

      <VideoStories />

      <section className="site-container section-py">
        <div className="grid grid-cols-1 gap-9 lg:grid-cols-2 lg:gap-20">
          <div>
            <h2 className="display-heading whitespace-pre-line text-4xl leading-tight text-[var(--color-primary)] md:text-5xl">{r("storyTitle")}</h2>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-[var(--color-gray)]">{r("storyText")}</p>
            <Link href="/about-us/our-team" className="text-link mt-5 inline-flex min-h-11 items-center gap-2">{r("storyLink")}<HiArrowRight aria-hidden="true" /></Link>
          </div>
          <ImpactStats stats={stats} locale={locale} footnote={t("statsSince")} />
        </div>
        <div className="mt-10 border-t border-[var(--color-border)] pt-8 md:mt-12">
          <div className="flex flex-col gap-3 md:flex-row md:items-baseline md:gap-6"><h3 className="text-xl">{r("placesTitle")}</h3><p className="text-[var(--color-gray)]">{r("placesText")}</p></div>
          <div className="mt-6"><PhotoRail /></div>
          <div className="mt-4 flex flex-wrap gap-2">{siteConfig.cityPageList.filter(city => ["bergen", "kristiansand"].includes(city.slug)).map(city => <Link key={city.slug} href={`/${city.slug}`} className="inline-flex min-h-11 items-center gap-4 rounded-md border border-[var(--color-border)] bg-white px-4 font-semibold text-[var(--color-primary)] hover:border-[var(--color-primary)]">{city.name}<HiArrowRight aria-hidden="true" size={16} /></Link>)}</div>
          <Link href="/about-us/our-team#regional-teams" className="text-link mt-4 inline-flex min-h-11 items-center">{r("placesLink")}<span aria-hidden="true" className="ml-2">↗</span></Link>
        </div>
      </section>

      <section className="bg-[var(--color-primary)] text-white">
        <div className="site-container grid grid-cols-1 gap-7 py-12 md:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] md:items-center md:gap-12 md:py-16">
          <div><p className="mb-4 text-xs font-semibold uppercase tracking-[0.16em] text-[#e7c38b]">{r("supportEyebrow")}</p><h2 className="display-heading max-w-2xl text-4xl leading-tight md:text-5xl">{r("supportTitle")}</h2><p className="mt-5 max-w-xl text-lg leading-relaxed text-[#e0e9e3]">{r("supportText")}</p></div>
          <div className="flex flex-col items-start gap-4 md:items-end"><ButtonLink href="/donate" variant="white" size="md">{r("supportPrimary")}<HiArrowRight aria-hidden="true" /></ButtonLink><Link href="/contact-us?topic=volunteer#contact-form" className="inline-flex min-h-11 items-center gap-2 font-semibold underline decoration-white/50 underline-offset-4">{r("supportSecondary")}<HiArrowRight aria-hidden="true" /></Link></div>
        </div>
      </section>

      <section className="site-container section-py-sm">
        <figure className="mx-auto max-w-3xl text-center">
          <figcaption className="eyebrow mb-4">{r("quoteTitle")}</figcaption>
          <blockquote className="display-heading text-2xl leading-relaxed text-[var(--color-primary)] md:text-3xl">“{hero("quran")}”</blockquote>
          <p className="mt-4 text-sm text-[var(--color-gray)]"><QuranRef>{hero("quranRef")}</QuranRef></p>
        </figure>
      </section>
    </>
  );
}
