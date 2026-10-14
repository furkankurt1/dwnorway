"use client";

import { useLocale, useTranslations } from "next-intl";

// Visible byline + "last updated" line. EEAT signal pair: tells readers
// (and Google) WHO authored the page and WHEN it was reviewed. Mirrors the
// Article JSON-LD's `author` + `dateModified` so the on-page text and the
// machine-readable signal match exactly.
type Props = {
  /** ISO date string — should match `dateModified` in the matching Article JSON-LD. */
  updated: string;
  tone?: "light" | "dark";
};

export default function ArticleMeta({ updated, tone = "light" }: Props) {
  const locale = useLocale();
  const t = useTranslations("articleMeta");
  const isNo = locale === "no";

  const date = new Date(updated);
  const formatted = new Intl.DateTimeFormat(isNo ? "nb-NO" : "en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Europe/Oslo",
  }).format(date);

  return (
    <p className={`text-sm mt-5 flex flex-wrap items-center gap-x-3 gap-y-1 ${tone === "dark" ? "text-white/85" : "text-[var(--color-gray)]"}`}>
      <span>{t("byline")}</span>
      <span aria-hidden="true">·</span>
      <span>
        <span className="font-medium">{t("updated")}:</span>{" "}
        <time dateTime={updated}>{formatted}</time>
      </span>
    </p>
  );
}
