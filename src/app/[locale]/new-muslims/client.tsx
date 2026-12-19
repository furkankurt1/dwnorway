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
import Image from "next/image";
import { dawahMedia } from "@/config/media";

export default function NewMuslimsPage() {
  const t = useTranslations("newMuslims");
  const nav = useTranslations("nav");
  const r = useTranslations("refreshFlows.newMuslims");
  const media = useTranslations("refreshMedia");
  const [journey, ...learning] = dawahMedia.learning;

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

  const welcome = dawahMedia.people.find((photo) => photo.id === "glede-ved-standen")!;

  return (
    <>
      <Breadcrumb items={[{ label: nav("newMuslims") }]} />
      <PageIntro
        eyebrow={r("eyebrow")}
        title={r("title")}
        description={t("intro")}
        media={
          <figure>
            <div className="relative aspect-[4/3] overflow-hidden rounded-3xl bg-[var(--color-light)] lg:aspect-square">
              <Image src={welcome.src} alt={media(welcome.altKey)} fill priority sizes="(max-width: 1023px) 100vw, 45vw" className="object-cover" style={{ objectPosition: welcome.objectPosition }} />
            </div>
            <figcaption className="mt-3 text-sm text-[var(--color-gray)]">{media(welcome.captionKey)}</figcaption>
          </figure>
        }
      >
        <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
          <ButtonLink href="/contact-us?topic=mentor#contact-form" size="lg">{t("shahadaCtaBtn")}</ButtonLink>
          <a href="#shahada" className="text-link min-h-11">{r("shahadaLink")}</a>
        </div>
        <div className="mt-6 [&_p]:justify-start"><ArticleMeta updated={CONTENT_LAST_UPDATED["/new-muslims"]} /></div>
      </PageIntro>

      {/* Three paths, read in order: understand, learn, find support. */}
      <section className="section-py">
        <div className="site-container">
          <div className="max-w-2xl">
            <h2 className="text-[clamp(2rem,3.6vw,2.75rem)] leading-[1.1] text-[var(--color-primary)]">{r("guideTitle")}</h2>
            <p className="mt-4 text-lg leading-relaxed text-[var(--color-gray)]">{r("guideIntro")}</p>
          </div>
          <ol className="mt-10 grid gap-5 lg:grid-cols-3 lg:gap-6">
            {groups.map(({ key, links }, index) => (
              <li key={key} className="flex flex-col rounded-3xl border border-[var(--color-border)] bg-white p-6 sm:p-8">
                <div className="flex items-center gap-3">
                  <span aria-hidden="true" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--color-primary)] text-sm font-semibold text-white tabular-nums">{index + 1}</span>
                  <h3 className="text-[1.625rem] leading-tight text-[var(--color-primary)]">{r(`${key}Title`)}</h3>
                </div>
                <p className="mt-3 leading-relaxed text-[var(--color-gray)]">{r(`${key}Text`)}</p>
                <ul className="mt-5 divide-y divide-[var(--color-border)] border-t border-[var(--color-border)]">
                  {links.map(({ key: linkKey, href, ...options }) => {
                    const external = "external" in options && options.external;
                    const body = <><span className="flex items-start justify-between gap-3 text-[1.0625rem] font-semibold text-[var(--color-primary)]">{r(`${linkKey}Title`)}<span aria-hidden="true" className="mt-0.5 text-[var(--color-gold-text)] transition-transform duration-150 group-hover:translate-x-0.5">{external ? "↗" : "→"}</span></span><span className="mt-1 block text-[0.9375rem] leading-relaxed text-[var(--color-gray)]">{r(`${linkKey}Text`)}</span></>;
                    const linkClass = "group block py-4";
                    return <li key={linkKey}>{external ? <a href={href} target="_blank" rel="noopener noreferrer" className={linkClass}>{body}</a> : href.startsWith("#") ? <a href={href} className={linkClass}>{body}</a> : <Link href={href} className={linkClass}>{body}</Link>}</li>;
                  })}
                </ul>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="shahada" className="band-night lattice overflow-hidden scroll-mt-28">
        <div className="site-container grid items-center gap-10 py-16 md:py-24 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-16">
          <div>
            <p className="eyebrow mb-4">{r("shahadaEyebrow")}</p>
            <h2 className="text-[clamp(2rem,3.6vw,2.75rem)] leading-[1.1] text-white">{t("shahadaTitle")}</h2>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-white/80">{t("shahadaIntro")}</p>
          </div>
          <div className="rounded-3xl bg-white p-6 text-[var(--color-dark)] sm:p-10">
            <p lang="ar" dir="rtl" className="text-[clamp(1.75rem,3.4vw,2.5rem)] leading-[1.9] text-[var(--color-primary)]">{t("shahadaArabic")}</p>
            <p className="mt-6 border-l-2 border-[var(--color-gold)] pl-4 text-lg italic leading-relaxed text-[var(--color-gold-text)]">{t("shahadaTransliteration")}</p>
            <p className="mt-5 text-lg leading-relaxed text-[var(--color-dark)]">{t("shahadaMeaning")}</p>
            <div className="mt-8 border-t border-[var(--color-border)] pt-6">
              <p className="mb-4 text-[var(--color-gray)]">{t("shahadaCtaText")}</p>
              <ButtonLink href="/contact-us?topic=mentor#contact-form" size="md">{t("shahadaCtaBtn")}</ButtonLink>
            </div>
          </div>
        </div>
      </section>

      <section className="section-py" aria-labelledby="community-photos-title">
        <div className="site-container">
          <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] md:items-end md:gap-12">
            <h2 id="community-photos-title" className="text-[clamp(2rem,3.6vw,2.75rem)] leading-[1.1] text-[var(--color-primary)]">{media("communityPhotoTitle")}</h2>
            <p className="max-w-xl text-lg leading-relaxed text-[var(--color-gray)]">{media("communityPhotoText")}</p>
          </div>
          <div className="mt-8 grid grid-cols-2 gap-3 md:mt-10 md:grid-cols-[1.6fr_1fr] md:grid-rows-2 md:gap-5">
            <figure className="col-span-2 md:col-span-1 md:row-span-2">
              <div className="relative aspect-[16/10] overflow-hidden rounded-3xl md:aspect-auto md:h-full md:min-h-[28rem]">
                <Image src={journey.src} alt={media(journey.altKey)} fill sizes="(max-width: 767px) 100vw, 60vw" className="object-cover" style={{ objectPosition: journey.objectPosition }} />
              </div>
              <figcaption className="mt-3 text-sm text-[var(--color-gray)]">{media(journey.captionKey)}</figcaption>
            </figure>
            {learning.slice(0, 2).map((photo) => (
              <figure key={photo.id}>
                <div className="relative aspect-[4/3] overflow-hidden rounded-3xl">
                  <Image src={photo.src} alt={media(photo.altKey)} fill sizes="(max-width: 767px) 50vw, 35vw" className="object-cover" style={{ objectPosition: photo.objectPosition }} />
                </div>
                <figcaption className="mt-2 text-sm text-[var(--color-gray)]">{media(photo.captionKey)}</figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-[var(--color-light)]">
        <div className="site-container section-py grid gap-10 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-16">
          <div>
            <h2 className="text-[clamp(2rem,3.6vw,2.75rem)] leading-[1.1] text-[var(--color-primary)]">{t("norwayTitle")}</h2>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-[var(--color-gray)]">{t("norwayIntro")}</p>
          </div>
          <ol className="grid gap-3">
            {[1, 2, 3, 4].map((step) => (
              <li key={step} className="flex gap-4 rounded-2xl bg-white p-5 sm:p-6">
                <span aria-hidden="true" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--color-light)] text-sm font-semibold text-[var(--color-primary)] tabular-nums">{step}</span>
                <p className="pt-1 text-[1.0625rem] leading-relaxed text-[var(--color-dark)]">{t(`norwayStep${step}`)}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <NorwayResources />

      <section className="bg-[var(--color-light)]">
        <div className="site-container section-py grid gap-8 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-16">
          <div>
            <h2 className="text-[clamp(2rem,3.6vw,2.75rem)] leading-[1.1] text-[var(--color-primary)]">{t("faqTitle")}</h2>
            <Link href="/about-us" className="text-link mt-6 hidden min-h-11 lg:inline-flex">{t("exploreAbout")} <span aria-hidden="true">→</span></Link>
          </div>
          <div>
            <div className="divide-y divide-[var(--color-primary)]/15 border-y border-[var(--color-primary)]/15">
              {[1, 2, 3, 4, 5].map((item) => (
                <details key={item} className="group">
                  <summary className="flex cursor-pointer items-center justify-between gap-4 py-5 text-[1.125rem] font-semibold text-[var(--color-dark)]">
                    <span>{t(`faqQ${item}`)}</span>
                    <span aria-hidden="true" className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white text-lg text-[var(--color-primary)] transition-transform duration-200 group-open:rotate-45">+</span>
                  </summary>
                  <p className="max-w-2xl pb-6 text-[1.0625rem] leading-relaxed text-[var(--color-gray)]">{t(`faqA${item}`)}</p>
                </details>
              ))}
            </div>
            <Link href="/about-us" className="text-link mt-6 inline-flex min-h-11 lg:hidden">{t("exploreAbout")} <span aria-hidden="true">→</span></Link>
          </div>
        </div>
      </section>
    </>
  );
}
