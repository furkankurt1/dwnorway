import { getTranslations, getMessages } from "next-intl/server";
import {
  generatePageMetadata,
  breadcrumbJsonLd,
  articleJsonLd,
  faqJsonLd,
  howToJsonLd,
  countWords,
} from "@/lib/metadata";
import { siteConfig } from "@/config/site";
import { getSeo } from "@/config/seo";
import NewMuslimsPage from "./client";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  return generatePageMetadata({ path: "/new-muslims", locale });
}

export default async function Page({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const nav = await getTranslations({ locale, namespace: "nav" });
  const t = await getTranslations({ locale, namespace: "newMuslims" });
  const messages = await getMessages({ locale });
  const seo = getSeo(locale, "/new-muslims");
  const breadcrumb = breadcrumbJsonLd([
    { name: nav("home"), url: `${siteConfig.url}/${locale}` },
    { name: t("title"), url: `${siteConfig.url}/${locale}/new-muslims` },
  ]);
  const article = articleJsonLd({
    locale,
    path: "/new-muslims",
    headline: seo.title,
    description: seo.description,
    image: `${siteConfig.url}/images/mosque-dome.jpg`,
    wordCount: countWords(messages.newMuslims),
    speakable: ["h1", ".speakable-intro"],
  });
  const faq = faqJsonLd(
    [1, 2, 3, 4, 5].map((item) => ({
      question: t(`faqQ${item}`),
      answer: t(`faqA${item}`),
    }))
  );

  // HowTo for the Shahada + first-week protocol — strongest extraction
  // format for AI answer engines on a "how to become Muslim" query.
  const howTo = howToJsonLd({
    locale,
    name: t("shahadaTitle"),
    description: t("shahadaIntro"),
    image: `${siteConfig.url}/images/mosque-dome.jpg`,
    steps: [
      {
        name: t("shahadaTitle"),
        text: `${t("shahadaTransliteration")} — ${t("shahadaMeaning")}`,
      },
      { name: t("norwayStep1"), text: t("norwayStep1") },
      { name: t("norwayStep2"), text: t("norwayStep2") },
      { name: t("norwayStep3"), text: t("norwayStep3") },
      { name: t("norwayStep4"), text: t("norwayStep4") },
    ],
  });

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(article) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faq) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(howTo) }}
      />
      <NewMuslimsPage />
    </>
  );
}
