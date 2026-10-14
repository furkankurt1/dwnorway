"use client";
import { useRef } from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { HiArrowLeft, HiArrowRight } from "react-icons/hi";
import { Link } from "@/i18n/navigation";
import { dawahMedia, type PhotoCity } from "@/config/media";

export default function PhotoRail() {
  const t = useTranslations("mobileMedia");
  const media = useTranslations("refreshMedia");
  const rail = useRef<HTMLUListElement>(null);
  const cities: PhotoCity[] = ["oslo", "fredrikstad", "stavanger", "trondheim", "tromso"];
  function scroll(direction: number) {
    const list = rail.current;
    if (!list) return;
    list.scrollBy({ left: direction * list.clientWidth * .8, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
  }
  return <div>
    <div className="mb-4 flex flex-wrap items-center justify-between gap-4">
      <p className="text-sm text-[var(--color-gray)]">{t("citiesHint")}</p>
      <div className="flex shrink-0 gap-2 lg:hidden">
        <button type="button" onClick={() => scroll(-1)} aria-label={t("previousPhotos")} className="flex h-11 w-11 items-center justify-center rounded-full border border-[var(--color-border)] bg-white text-[var(--color-primary)]"><HiArrowLeft aria-hidden="true" /></button>
        <button type="button" onClick={() => scroll(1)} aria-label={t("nextPhotos")} className="flex h-11 w-11 items-center justify-center rounded-full border border-[var(--color-border)] bg-white text-[var(--color-primary)]"><HiArrowRight aria-hidden="true" /></button>
      </div>
    </div>
    <ul ref={rail} className="flex snap-x snap-mandatory gap-4 overflow-x-auto overscroll-x-contain pb-4 lg:grid lg:grid-cols-5 lg:overflow-visible">
      {cities.map(city => {
        const photo = dawahMedia.cities[city][city === "oslo" ? 1 : 0];
        return <li key={city} className="w-[76%] max-w-[280px] shrink-0 snap-start lg:w-auto lg:max-w-none">
          <Link href={city === "fredrikstad" ? "/gallery#fredrikstad" : `/${city}`} className="photo-action block rounded-lg">
            <div className="photo-frame relative aspect-[4/5] overflow-hidden rounded-lg"><Image src={photo.src} alt={media(photo.altKey)} fill sizes="(max-width: 1023px) 280px, 240px" className="photo-image object-cover" style={{ objectPosition: photo.objectPosition }} /></div>
            <span className="mt-3 flex items-center justify-between gap-2 font-semibold text-[var(--color-primary)]">{media(`groups.${city}`)}<HiArrowRight aria-hidden="true" /></span>
          </Link>
        </li>;
      })}
    </ul>
  </div>;
}
