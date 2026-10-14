import { getTranslations } from "next-intl/server";
import {
  generatePageMetadata,
  breadcrumbJsonLd,
  imageGalleryJsonLd,
} from "@/lib/metadata";
import { siteConfig } from "@/config/site";
import { getSeo } from "@/config/seo";
import { galleryPhotos } from "@/config/media";
import GalleryPage from "./client";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  return generatePageMetadata({ path: "/gallery", locale });
}

export default async function Page({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const nav = await getTranslations({ locale, namespace: "nav" });
  const tGallery = await getTranslations({ locale, namespace: "gallery" });
  const media = await getTranslations({ locale, namespace: "refreshMedia" });
  const seo = getSeo(locale, "/gallery");
  const breadcrumb = breadcrumbJsonLd([
    { name: nav("home"), url: `${siteConfig.url}/${locale}` },
    { name: tGallery("title"), url: `${siteConfig.url}/${locale}/gallery` },
  ]);
  const gallery = imageGalleryJsonLd({
    locale,
    path: "/gallery",
    name: seo.title,
    description: seo.description,
    images: galleryPhotos.map((photo) => ({
      url: `${siteConfig.url}${photo.src}`,
      caption: media(photo.captionKey),
    })),
  });

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(gallery) }}
      />
      <GalleryPage />
    </>
  );
}
