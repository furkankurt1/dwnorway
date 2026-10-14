"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { FaCheckCircle, FaTimesCircle, FaHeart } from "react-icons/fa";
import Spinner from "@/components/Spinner";
import { ButtonLink } from "@/components/ui/Button";
type Status = "loading" | "success" | "failed";

export default function DonateCompleteClient() {
  const t = useTranslations("donate");
  const nav = useTranslations("nav");
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id");

  const [status, setStatus] = useState<Status>("loading");
  const [amount, setAmount] = useState<number | null>(null);
  const [email, setEmail] = useState<string | null>(null);

  useEffect(() => {
    if (!sessionId) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setStatus("failed");
      return;
    }

    fetch(`/api/stripe/session-status?session_id=${encodeURIComponent(sessionId)}`)
      .then((r) => r.json() as Promise<{ paymentStatus?: string; amountTotal?: number; customerEmail?: string }>)
      .then((data) => {
        if (data.paymentStatus === "paid") {
          setStatus("success");
          setAmount(data.amountTotal ? data.amountTotal / 100 : null);
          setEmail(data.customerEmail ?? null);
        } else {
          setStatus("failed");
        }
      })
      .catch(() => setStatus("failed"));
  }, [sessionId]);

  if (status === "loading") {
    return (
      <section className="min-h-[80vh] flex items-center justify-center px-4 py-24">
        <div className="text-center">
          <Spinner size={40} />
          <p className="text-[var(--color-gray)] mt-4">{t("completeCheckingText")}</p>
        </div>
      </section>
    );
  }

  if (status === "failed") {
    return (
      <section className="min-h-[80vh] flex items-center justify-center px-4 py-24">
        <div className="max-w-lg w-full text-center">
          <div
            className="w-24 h-24 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-8"
          >
            <FaTimesCircle size={48} className="text-red-500" aria-hidden="true" />
          </div>
          <h1 className="text-3xl md:text-4xl font-[family-name:var(--font-heading)] font-bold mb-4 text-[var(--color-dark)] tracking-tight">
            {t("completeFailedTitle")}
          </h1>
          <p className="text-[var(--color-gray)] text-base md:text-lg mb-10 leading-relaxed">
            {t("completeFailedText")}
          </p>
          <ButtonLink href="/donate" variant="primary">
            {t("successBack")}
          </ButtonLink>
        </div>
      </section>
    );
  }

  return (
    <section className="min-h-[80vh] flex items-center justify-center px-4 py-24">
      <div className="max-w-lg w-full text-center">
        <div
          className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-8"
        >
          <FaCheckCircle size={48} className="text-green-500" aria-hidden="true" />
        </div>

        <h1
          className="text-3xl md:text-4xl font-[family-name:var(--font-heading)] font-bold mb-4 text-[var(--color-dark)] tracking-tight"
        >
          {t("successTitle")}
        </h1>

        {amount !== null && (
          <p
            className="text-2xl font-[family-name:var(--font-heading)] font-semibold text-[var(--color-gold-text)] mb-4 tabular-nums"
          >
            {amount} kr
          </p>
        )}

        <p
          className="text-[var(--color-gray)] text-base md:text-lg mb-2 leading-relaxed"
        >
          {t("successText")}
        </p>

        {email && (
          <p
            className="text-sm text-[var(--color-gray)] mb-10"
          >
            {t("receiptSent", { email })}
          </p>
        )}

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
