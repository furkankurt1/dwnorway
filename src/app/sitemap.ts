import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";
import { dawahMedia, galleryPhotos } from "@/config/media";
import { CONTENT_LAST_UPDATED } from "@/config/content-dates";
import { hreflangFor } from "@/i18n/locale-tags";

const BASE_URL = siteConfig.url;
const LOCALES = ["en", "no"] as const;
const DEFAULT_LOCALE = "en";

// Match the trailing-slash convention used by `generatePageMetadata`'s
// canonical so sitemap URL == canonical URL exactly.
function localizedUrl(locale: string, route: string): string {
  return route === "/"
    ? `${BASE_URL}/${locale}`
    : `${BASE_URL}/${locale}${route}`;
}

const PRIORITY: Record<string, number> = {
  "/": 1.0,
  "/donate": 0.9,
  "/free-quran": 0.9,
  "/support-dawah": 0.85,
  "/gallery": 0.8,
  "/new-muslims": 0.8,
  "/why-islam": 0.8,
  "/what-is-islam": 0.8,
  "/who-is-muhammad": 0.8,
  "/five-pillars": 0.7,
  "/oslo": 0.75,
  "/bergen": 0.7,
  "/trondheim": 0.7,
  "/stavanger": 0.7,
  "/kristiansand": 0.7,
  "/tromso": 0.7,
  "/about-us": 0.7,
  "/about-us/our-team": 0.7,
  "/contact-us": 0.7,
  "/about-us/our-mission": 0.6,
  "/about-us/our-vision": 0.6,
  "/privacy-policy": 0.3,
  "/terms": 0.3,
  "/donation-agreement": 0.3,
};

const CHANGE_FREQ: Record<
  string,
  "daily" | "weekly" | "monthly" | "yearly"
> = {
  "/": "weekly",
  "/gallery": "monthly",
  "/donate": "monthly",
  "/privacy-policy": "yearly",
  "/terms": "yearly",
  "/donation-agreement": "yearly",
};

// Hero image for each route — surfaced in the image sitemap so Google
// Images has a concrete URL per page (in addition to the per-image
// schemas we already emit on /gallery). Not every page has one; if a
// route is missing here it just gets no <image:image> entry.
const HERO_IMAGES: Record<string, string> = {
  "/": dawahMedia.hero.src,
  ...Object.fromEntries(Object.entries(dawahMedia.cities)
    .filter(([slug]) => siteConfig.cityPageList.some((city) => city.slug === slug))
    .map(([slug, photos]) => [`/${slug}`, (photos.find((photo) => photo.height > photo.width) ?? photos[0]).src])),
};

export default function sitemap(): MetadataRoute.Sitemap {
  const routes = Object.keys(CONTENT_LAST_UPDATED);

  return LOCALES.flatMap((locale) =>
    routes.map((route) => {
      const entry: MetadataRoute.Sitemap[number] = {
        url: localizedUrl(locale, route),
        lastModified: new Date(CONTENT_LAST_UPDATED[route]),
        changeFrequency: CHANGE_FREQ[route] ?? "monthly",
        priority: PRIORITY[route] ?? 0.5,
        alternates: {
          languages: {
            [hreflangFor("en")]: localizedUrl("en", route),
            [hreflangFor("no")]: localizedUrl("no", route),
            "x-default": localizedUrl(DEFAULT_LOCALE, route),
          },
        },
      };

      if (route === "/gallery") {
        entry.images = galleryPhotos.map(
          (img) => `${BASE_URL}${img.src}`
        );
      } else if (HERO_IMAGES[route]) {
        entry.images = [`${BASE_URL}${HERO_IMAGES[route]}`];
      }

      return entry;
    })
  );
}
