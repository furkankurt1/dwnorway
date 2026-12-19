"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { HiChevronRight } from "react-icons/hi";

type Item = { label: string; href?: string };

export default function Breadcrumb({ items }: { items: Item[] }) {
  const t = useTranslations("breadcrumbs");

  return (
    <nav aria-label={t("ariaLabel")} className="site-container pt-5">
      <ol className="flex flex-wrap items-center gap-2 text-[0.8125rem] text-[var(--color-gray)]">
        <li>
          <Link
            href="/"
            className="flex items-center gap-1 hover:text-[var(--color-primary)] transition-colors"
          >
            <span>{t("home")}</span>
          </Link>
        </li>
        {items.map((item, i) => {
          const last = i === items.length - 1;
          return (
            <li key={i} className="flex items-center gap-2">
              <HiChevronRight size={14} aria-hidden="true" className="text-[var(--color-border)]" />
              {last || !item.href ? (
                <span aria-current={last ? "page" : undefined} className="text-[var(--color-dark)] font-medium">
                  {item.label}
                </span>
              ) : (
                <Link
                  href={item.href as "/"}
                  className="hover:text-[var(--color-primary)] transition-colors"
                >
                  {item.label}
                </Link>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
