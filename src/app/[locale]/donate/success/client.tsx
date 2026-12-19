"use client";

import { useTranslations } from "next-intl";
import { HiCheck } from "react-icons/hi";
import { ButtonLink } from "@/components/ui/Button";

export default function DonateSuccessClient({ confirmed }: { confirmed: boolean }) {
  const t = useTranslations("donate");
  const nav = useTranslations("nav");

  return (
    <section className="min-h-[80vh] flex items-center justify-center px-4 py-24">
      <div className="max-w-lg w-full text-center">
        <div
          className={`mx-auto mb-8 flex h-16 w-16 items-center justify-center rounded-full ${confirmed ? "bg-[var(--color-primary)] text-white" : "border border-[var(--color-border)] font-[family-name:var(--font-heading)] text-3xl text-[var(--color-primary)]"}`}
        >
          {confirmed ? <HiCheck size={30} aria-hidden="true" /> : <span aria-hidden="true">i</span>}
        </div>

        <h1
          className="text-3xl md:text-4xl font-[family-name:var(--font-heading)] font-medium mb-4 text-[var(--color-dark)] tracking-tight"
        >
          {t(confirmed ? "successTitle" : "completeFailedTitle")}
        </h1>

        <p
          className="text-[var(--color-gray)] text-base md:text-lg mb-10 leading-relaxed"
        >
          {t(confirmed ? "successText" : "completeFailedText")}
        </p>

        <div
          className="flex flex-col sm:flex-row gap-3 justify-center"
        >
          <ButtonLink href="/donate" variant="primary">
            {t("successBack")}
          </ButtonLink>
          <ButtonLink href="/" variant="secondary">
            {nav("home")}
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
