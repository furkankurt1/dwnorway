"use client";
import { useRef } from "react";
import { useTranslations } from "next-intl";
import { HiArrowLeft, HiArrowRight } from "react-icons/hi";
import { FaTiktok } from "react-icons/fa";
import TikTokEmbed from "@/components/TikTokEmbed";
import { dawahVideos } from "@/config/videos";
import { siteConfig } from "@/config/site";

export default function VideoStories() {
  const t = useTranslations("mobileMedia");
  const list = useRef<HTMLDivElement>(null);
  function scroll(direction: number) {
    const node = list.current;
    if (!node) return;
    node.scrollBy({ left: direction * node.clientWidth * .8, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
  }
  return <section className="border-y border-[var(--color-border)] bg-white py-12 md:py-16" aria-labelledby="video-stories-title">
    <div className="site-container">
      <div className="flex flex-wrap items-end justify-between gap-5">
        <div className="min-w-0 max-w-full"><p className="eyebrow mb-3">{t("videoEyebrow")}</p><h2 id="video-stories-title" className="display-heading text-4xl text-[var(--color-primary)] md:text-5xl">{t("videoTitle")}</h2><p className="mt-4 max-w-2xl leading-relaxed text-[var(--color-gray)]">{t("videoIntro")}</p></div>
        <div className="flex gap-2 lg:hidden">
          <button type="button" onClick={() => scroll(-1)} aria-label={t("previousVideos")} className="flex h-11 w-11 items-center justify-center rounded-full border border-[var(--color-border)] text-[var(--color-primary)]"><HiArrowLeft aria-hidden="true" /></button>
          <button type="button" onClick={() => scroll(1)} aria-label={t("nextVideos")} className="flex h-11 w-11 items-center justify-center rounded-full border border-[var(--color-border)] text-[var(--color-primary)]"><HiArrowRight aria-hidden="true" /></button>
        </div>
      </div>
      <div ref={list} className="mt-7 grid auto-cols-[min(76%,260px)] grid-flow-col grid-rows-[auto_auto_auto_auto] snap-x snap-mandatory gap-x-4 overflow-x-auto overscroll-x-contain pb-4 lg:auto-cols-auto lg:grid-cols-5 lg:overflow-visible">
        {dawahVideos.map(video => <div key={video.id} className="row-span-4 grid min-w-0 grid-rows-subgrid snap-start"><TikTokEmbed video={video} title={t(`videos.${video.id}.title`)} description={t(`videos.${video.id}.description`)} /></div>)}
      </div>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-4"><p className="max-w-xl text-sm leading-relaxed text-[var(--color-gray)]">{t("videoPrivacy")}</p><a href={siteConfig.social.tiktok} target="_blank" rel="noopener noreferrer" className="text-link min-h-11 text-sm"><FaTiktok aria-hidden="true" />{t("followVideos")}<span aria-hidden="true">↗</span></a></div>
    </div>
  </section>;
}
