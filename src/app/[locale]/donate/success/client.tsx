"use client";

import { useTranslations } from "next-intl";
import { FaCheckCircle, FaHeart, FaInfoCircle } from "react-icons/fa";
import { ButtonLink } from "@/components/ui/Button";

export default function DonateSuccessClient({ confirmed }: { confirmed: boolean }) {
  const t = useTranslations("donate");
  const nav = useTranslations("nav");

  return (
    <section className="min-h-[80vh] flex items-center justify-center px-4 py-24">
      <div className="max-w-lg w-full text-center">
        <div
          className={`w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-8 ${confirmed ? "bg-green-100" : "bg-[var(--color-surface)]"}`}
        >
          {confirmed ? <FaCheckCircle size={48} className="text-green-700" aria-hidden="true" /> : <FaInfoCircle size={48} className="text-[var(--color-gray)]" aria-hidden="true" />}
        </div>

        <h1
          className="text-3xl md:text-4xl font-[family-name:var(--font-heading)] font-bold mb-4 text-[var(--color-dark)] tracking-tight"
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
            <FaHeart size={14} aria-hidden="true" />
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
