"use client";

import Image from "next/image";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import Breadcrumb from "@/components/Breadcrumb";
import PhotoFrame from "@/components/PhotoFrame";
import { dawahMedia, type PhotoCity } from "@/config/media";
import { HiArrowRight, HiPlus } from "react-icons/hi";

export default function CityPage({ slug, name }: { slug: string; name: string }) {
  const t = useTranslations("cityPages");
  const nav = useTranslations("nav");
  const media = useTranslations("refreshMedia");
  const k = (key: string) => t(`${slug}.${key}`);
  const photos = Object.prototype.hasOwnProperty.call(dawahMedia.cities, slug) ? dawahMedia.cities[slug as PhotoCity] : [];
  // Match the tall hero frame to a portrait source where one is available.
  const hero = photos.find((photo) => photo.height > photo.width) ?? photos[0];
  const supporting = photos.find((photo) => photo.id !== hero?.id);
  const sections = [{ title: k("h2a"), text: k("body1") }, { title: k("h2b"), text: k("body2") }];
  const faqs = [{ q: k("faqQ1"), a: k("faqA1") }, { q: k("faqQ2"), a: k("faqA2") }];
  const explore = [{ href: "/what-is-islam" as const, label: nav("whatIsIslam") }, { href: "/new-muslims" as const, label: nav("newMuslims") }, { href: "/free-quran" as const, label: nav("freeQuran") }];

  return <>
    <Breadcrumb items={[{ label: name }]} />
    <section className="bg-[#faf8f3] px-5 py-10 sm:px-8 md:py-16">
      <div className={`mx-auto max-w-6xl ${hero ? "grid items-center gap-9 md:grid-cols-[1.05fr_1fr] lg:gap-16" : "max-w-3xl"}`}>
        <div>
          <p className="mb-4 text-sm font-semibold uppercase tracking-[0.16em] text-[#7a5316]">{media("cityEyebrow", { city: name })}</p>
          <h1 className="text-4xl font-bold leading-tight tracking-tight text-[#1a2421] lg:text-5xl">{k("h1")}</h1>
          <p className="speakable-intro mt-6 text-lg leading-relaxed text-[#52605a]">{k("intro")}</p>
          <div className="mt-7 flex flex-wrap gap-3"><Link href="/free-quran" className="rounded-full bg-[#183d35] px-6 py-3.5 font-semibold text-white hover:bg-[#244f43]">{k("ctaText")}</Link><Link href="/contact-us" className="rounded-full border border-[#183d35]/25 px-6 py-3.5 font-semibold text-[#183d35] hover:bg-[#edf1eb]">{nav("contactUs")}</Link></div>
        </div>
        {hero && <figure><PhotoFrame className="relative aspect-[4/5] max-h-[600px] overflow-hidden rounded-xl bg-[#eae9e2]"><Image src={hero.src} alt={media(hero.altKey)} fill priority sizes="(max-width: 768px) 100vw, 50vw" className="photo-image object-cover" style={{ objectPosition: hero.objectPosition }} /></PhotoFrame><figcaption className="mt-3 text-sm leading-relaxed text-[#52605a]">{media(hero.captionKey)}</figcaption></figure>}
      </div>
    </section>
    <section className="px-5 py-12 sm:px-8 md:py-16"><div className="mx-auto max-w-6xl grid gap-10 md:grid-cols-2 md:gap-16">{sections.map((section) => <article key={section.title}><h2 className="mb-4 text-2xl font-semibold text-[#1a2421] md:text-3xl">{section.title}</h2><p className="text-lg leading-relaxed text-[#52605a]">{section.text}</p></article>)}</div></section>
    {supporting && <section className="px-5 pb-12 sm:px-8 md:pb-16"><div className="mx-auto max-w-6xl grid items-center gap-8 md:grid-cols-2 md:gap-16"><figure><PhotoFrame className="relative aspect-[4/3] overflow-hidden rounded-xl bg-[#eae9e2]"><Image src={supporting.src} alt={media(supporting.altKey)} fill sizes="(max-width: 768px) 100vw, 50vw" className="photo-image object-cover" style={{ objectPosition: supporting.objectPosition }} /></PhotoFrame><figcaption className="mt-3 text-sm leading-relaxed text-[#52605a]">{media(supporting.captionKey)}</figcaption></figure><div><h2 className="text-2xl font-semibold text-[#1a2421] md:text-3xl">{media("morePhotosTitle", { city: name })}</h2><p className="mt-4 leading-relaxed text-[#52605a]">{media("morePhotosText")}</p><Link href={`/gallery#${slug}` as "/gallery"} className="mt-5 inline-flex min-h-11 items-center gap-2 font-semibold text-[#183d35] underline underline-offset-4">{nav("gallery")}<HiArrowRight aria-hidden="true" /></Link></div></div></section>}
    <section className="bg-[#edf1eb] px-5 py-12 sm:px-8 md:py-16"><div className="mx-auto max-w-3xl"><h2 className="mb-7 text-2xl font-semibold text-[#1a2421] md:text-3xl">{media("cityFaq", { city: name })}</h2><div className="divide-y divide-[#183d35]/20">{faqs.map((faq, index) => <details key={faq.q} open={index === 0} className="group py-5"><summary className="flex cursor-pointer list-none items-center justify-between gap-5 text-lg font-semibold text-[#183d35]"><span className="min-w-0">{faq.q}</span><span className="flex h-[32px] w-[32px] shrink-0 items-center justify-center"><HiPlus className="transition-transform group-open:rotate-45" size={20} aria-hidden="true" /></span></summary><p className="mt-4 max-w-2xl leading-relaxed text-[#52605a]">{faq.a}</p></details>)}</div></div></section>
    <section className="px-5 py-12 sm:px-8"><div className="mx-auto max-w-6xl grid gap-4 sm:grid-cols-3">{explore.map((link) => <Link key={link.href} href={link.href} className="flex items-center justify-between gap-4 rounded-xl border border-[#183d35]/20 p-5 font-semibold text-[#183d35] transition-colors hover:bg-[#edf1eb]">{link.label}<HiArrowRight aria-hidden="true" /></Link>)}</div></section>
  </>;
}
