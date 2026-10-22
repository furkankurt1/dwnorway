"use client";

import { useState, useEffect, useCallback, useRef, ReactNode } from "react";
import { useTranslations } from "next-intl";
import { useLocale } from "next-intl";
import { useSearchParams } from "next/navigation";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import FadeIn from "@/components/animations/FadeIn";
import PageIntro from "@/components/ui/PageIntro";
import StaggerChildren, { StaggerItem } from "@/components/animations/StaggerChildren";
import { Link } from "@/i18n/navigation";
import { parseDonationAmount, isValidDonationAmount } from "@/lib/donation-amount";
import { FaCreditCard, FaArrowLeft, FaArrowRight, FaPaypal } from "react-icons/fa";
import { SiVisa, SiMastercard } from "react-icons/si";
import Spinner from "@/components/Spinner";
import Breadcrumb from "@/components/Breadcrumb";
import { loadStripe } from "@stripe/stripe-js/pure";
import type { Stripe } from "@stripe/stripe-js";
import {
  EmbeddedCheckoutProvider,
  EmbeddedCheckout,
} from "@stripe/react-stripe-js";

const PRESET_AMOUNTS = [100, 200, 500, 1000];
const STRONG_OUT = [0.23, 1, 0.32, 1] as const;

type Frequency = "once" | "monthly";
type MethodKey = "vipps" | "paypal" | "card";

const stripeKey = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY;

const paypalEnabled = !!process.env.NEXT_PUBLIC_PAYPAL_CLIENT_ID;
const vippsEnabled = process.env.NEXT_PUBLIC_VIPPS_ENABLED === "true";

/** Use the official payment badge unchanged, including its built-in clear space. */
function VippsLogo({ alt }: { alt: string }) {
  return <Image src="/images/brands/vipps-payment-badge.svg" alt={alt} width={144} height={91} sizes="144px" className="h-auto w-36 shrink-0" />;
}

function PaymentMethodCard({ method, brand, title, description, buttonLabel, disabled, onClick }: {
  method: MethodKey;
  brand: ReactNode;
  title: string;
  description: string;
  buttonLabel: string;
  disabled: boolean;
  onClick: () => void;
}) {
  return (
    <div className="h-full rounded-2xl border border-[var(--color-border)] bg-white p-5 sm:p-6 flex flex-col">
      <div className="flex min-h-24 items-center mb-4">{brand}</div>
      <h3 className="sr-only">{title}</h3>
      <p className="text-[var(--color-gray)] text-sm leading-relaxed grow mb-6">{description}</p>
      <button id={`donation-method-${method}`} type="button" disabled={disabled} onClick={onClick} data-press className="w-full min-h-12 py-3 px-4 bg-[var(--color-primary)] text-white rounded-lg font-semibold text-sm flex items-center justify-between gap-3 transition-colors hover:bg-[var(--color-dark)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--color-primary)] disabled:cursor-not-allowed disabled:opacity-60">
        <span>{buttonLabel}</span>
        <FaArrowRight size={12} className="shrink-0" aria-hidden="true" />
      </button>
    </div>
  );
}

export default function DonatePage() {
  const t = useTranslations("donate");
  const ui = useTranslations("donationUi");
  const mobile = useTranslations("mobileDonation");
  const nav = useTranslations("nav");
  const locale = useLocale();
  const searchParams = useSearchParams();

  const [frequency, setFrequency] = useState<Frequency>("once");
  const [amount, setAmount] = useState<number>(200);
  const [customAmount, setCustomAmount] = useState("");
  const [useCustom, setUseCustom] = useState(false);
  const [vippsLoading, setVippsLoading] = useState(false);
  const [stripeLoading, setStripeLoading] = useState(false);
  const [paypalLoading, setPaypalLoading] = useState(false);
  const [clientSecret, setClientSecret] = useState<string | null>(null);
  const [stripe, setStripe] = useState<Stripe | null>(null);
  const [errorMsg, setErrorMsg] = useState("");
  const [failedStatus, setFailedStatus] = useState(false);
  // Two-step flow: user picks a method first, then sees the amount form.
  // `null` = method picker visible; non-null = amount form for that method.
  const [selectedMethod, setSelectedMethod] = useState<MethodKey | null>(null);
  const amountHeadingRef = useRef<HTMLHeadingElement>(null);
  const returnFocusMethodRef = useRef<MethodKey | null>(null);

  const effectiveAmount = useCustom ? parseDonationAmount(customAmount) : amount;
  const amountInvalid = !isValidDonationAmount(effectiveAmount);
  const displayedError = amountInvalid ? t("amountError") : errorMsg;

  const anyLoading = vippsLoading || stripeLoading || paypalLoading;
  const vippsDisabled = !vippsEnabled;
  const stripeEnabled = !!stripeKey;

  useEffect(() => {
    if (searchParams.get("status") === "failed") setFailedStatus(true);
  }, [searchParams]);

  // Pre-select the payment method when the user arrives via a link like
  // `/donate?method=vipps`. We only honour the param if that method is
  // actually available — otherwise fall through to the picker so the user
  // isn't trapped on a disabled card.
  useEffect(() => {
    const m = searchParams.get("method");
    if (m === "vipps" && vippsEnabled) setSelectedMethod("vipps");
    else if (m === "paypal" && paypalEnabled) setSelectedMethod("paypal");
    else if (m === "card" && stripeEnabled) setSelectedMethod("card");
  }, [searchParams, stripeEnabled]);

  useEffect(() => {
    setErrorMsg("");
  }, [frequency, selectedMethod]);

  function validAmount() {
    if (amountInvalid) {
      setErrorMsg(t("amountError"));
      return false;
    }
    setErrorMsg("");
    return true;
  }

  async function handleVipps() {
    if (anyLoading) return;
    if (vippsDisabled) return;
    if (!validAmount()) return;
    setVippsLoading(true);

    try {
      const endpoint =
        frequency === "monthly" ? "/api/vipps/agreement" : "/api/vipps/initiate";
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount: effectiveAmount, locale }),
        signal: AbortSignal.timeout(30000),
      });

      if (!res.ok) throw new Error("initiate failed");

      const { redirectUrl } = (await res.json()) as { redirectUrl: string };
      window.location.href = redirectUrl;
    } catch {
      setErrorMsg(t("vippsError"));
      setVippsLoading(false);
    }
  }

  async function handleStripe() {
    if (anyLoading) return;
    if (!validAmount()) return;
    if (!stripeKey) {
      setErrorMsg(t("stripeError"));
      return;
    }
    setStripeLoading(true);

    let timeout: ReturnType<typeof setTimeout> | undefined;
    try {
      const instance = await Promise.race([
        loadStripe(stripeKey),
        new Promise<never>((_, reject) => { timeout = setTimeout(() => reject(new Error("stripe_load_timeout")), 15000); }),
      ]);
      clearTimeout(timeout);
      if (!instance) throw new Error("stripe_unavailable");
      setStripe(instance);
      const res = await fetch("/api/stripe/create-session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount: effectiveAmount, locale, frequency }),
        signal: AbortSignal.timeout(30000),
      });

      if (!res.ok) throw new Error("create-session failed");

      const { clientSecret: cs } = (await res.json()) as { clientSecret: string };
      setClientSecret(cs);
    } catch {
      setErrorMsg(t("stripeError"));
      setStripeLoading(false);
    } finally {
      clearTimeout(timeout);
    }
  }

  async function handlePaypal() {
    if (anyLoading) return;
    if (!paypalEnabled) {
      setErrorMsg(t("paypalUnavailable"));
      return;
    }
    if (!validAmount()) return;
    setPaypalLoading(true);

    try {
      const res = await fetch("/api/paypal/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount: effectiveAmount, locale, frequency }),
      });

      if (!res.ok) throw new Error("paypal create failed");

      const { approveUrl } = (await res.json()) as { approveUrl?: string };
      if (approveUrl) {
        window.location.href = approveUrl;
      } else {
        throw new Error("no approve url");
      }
    } catch {
      setErrorMsg(t("paypalUnavailable"));
      setPaypalLoading(false);
    }
  }

  const cancelStripe = useCallback(() => {
    setClientSecret(null);
    setStripeLoading(false);
  }, []);

  const amountSuffix = frequency === "monthly" ? t("perMonth") : "";

  // Look-up table for the selected-method header + pay button. Keeps the
  // amount form generic — only the brand identity and the handler differ
  // per method.
  const methodMeta: Record<MethodKey, {
    name: string;
    icon: ReactNode;
    payLabel: string;
    loading: boolean;
    handler: () => void;
  }> = {
    vipps: {
      name: "Vipps",
      icon: <VippsLogo alt={mobile("vippsLogoAlt")} />,
      payLabel: t("vipps"),
      loading: vippsLoading,
      handler: handleVipps,
    },
    paypal: {
      name: "PayPal",
      icon: <FaPaypal size={18} style={{ color: "#003087" }} aria-hidden="true" />,
      payLabel: t("paypal"),
      loading: paypalLoading,
      handler: handlePaypal,
    },
    card: {
      name: mobile("card"),
      icon: <FaCreditCard size={18} style={{ color: "#183d35" }} aria-hidden="true" />,
      payLabel: t("card"),
      loading: stripeLoading,
      handler: handleStripe,
    },
  };
  const currentMethod = selectedMethod ? methodMeta[selectedMethod] : null;

  return (
    <>
      <Breadcrumb items={[{ label: nav("donate") }]} />

      <PageIntro eyebrow={nav("donate")} title={t("title")} description={t("intro")} />

      <section className="section-py">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <FadeIn>
            <AnimatePresence>
              {failedStatus && (
                <motion.div
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.25, ease: STRONG_OUT }}
                  className="mb-8 p-4 bg-red-50 border border-red-200 rounded-xl text-red-700 text-center"
                >
                  {t("paymentFailed")}
                </motion.div>
              )}
            </AnimatePresence>

            <AnimatePresence mode="wait">
              {clientSecret ? (
                <motion.div
                  key="checkout"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.3, ease: STRONG_OUT }}
                >
                  <div className="flex items-center justify-between mb-4">
                    <button
                      type="button"
                      onClick={cancelStripe}
                      data-press
                      className="link-animated flex items-center gap-2 text-sm text-[var(--color-gray)] hover:text-[var(--color-gold-text)]"
                    >
                      <FaArrowLeft size={12} aria-hidden="true" />
                      {t("backToOptions")}
                    </button>
                    <span className="text-sm font-semibold text-[var(--color-dark)] tabular-nums">
                      {effectiveAmount} kr{amountSuffix}
                    </span>
                  </div>
                  <div className="bg-white rounded-2xl border-2 border-gray-100 overflow-hidden -mx-4 sm:mx-0">
                    {/* -mx-4 on mobile lets Stripe Checkout iframe go edge-to-edge
                       on narrow screens where its internal layout already has
                       padding. Saves ~32px of cramped content. */}
                    <EmbeddedCheckoutProvider
                      stripe={stripe}
                      options={{ clientSecret }}
                    >
                      <EmbeddedCheckout />
                    </EmbeddedCheckoutProvider>
                  </div>
                </motion.div>
              ) : !selectedMethod ? (
                // ─── Method picker ─────────────────────────────────────
                // First step: user chooses how they want to donate. Clicking
                // a card moves them to the amount form for that method.
                // Amount/frequency aren't shown yet so the page isn't busy.
                <motion.div
                  key="picker"
                  onAnimationComplete={() => {
                    if (returnFocusMethodRef.current) {
                      document.getElementById(`donation-method-${returnFocusMethodRef.current}`)?.focus({ preventScroll: true });
                      returnFocusMethodRef.current = null;
                    }
                  }}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                >
                  <div className="text-center mb-8">
                    <h2 className="text-2xl md:text-3xl font-[family-name:var(--font-heading)] font-semibold text-[var(--color-dark)] mb-2">
                      {t("chooseMethodTitle")}
                    </h2>
                    <p className="text-[var(--color-gray)] text-sm md:text-base max-w-xl mx-auto">
                      {t("chooseMethodIntro")}
                    </p>
                  </div>

                  <StaggerChildren className="grid grid-cols-1 md:grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-4">
                    {!vippsDisabled && (
                      <StaggerItem>
                        <PaymentMethodCard
                          method="vipps"
                          brand={<VippsLogo alt={mobile("vippsLogoAlt")} />}
                          title="Vipps"
                          description={t("vippsDesc")}
                          buttonLabel={mobile("continueVipps")}
                          disabled={anyLoading}
                          onClick={() => setSelectedMethod("vipps")}
                        />
                      </StaggerItem>
                    )}
                    {stripeEnabled && (
                      <StaggerItem>
                        <PaymentMethodCard
                          method="card"
                          brand={
                            <div>
                              <div className="flex items-center gap-3 text-[var(--color-primary)]">
                                <FaCreditCard size={25} aria-hidden="true" />
                                <span className="text-2xl font-[family-name:var(--font-heading)] font-semibold">{mobile("card")}</span>
                              </div>
                              <div className="flex items-center gap-4 mt-3 text-[var(--color-dark)]">
                                <SiVisa size={36} aria-label="Visa" />
                                <SiMastercard size={30} aria-label="Mastercard" />
                              </div>
                            </div>
                          }
                          title={mobile("card")}
                          description={t("cardDesc")}
                          buttonLabel={mobile("continueCard")}
                          disabled={anyLoading}
                          onClick={() => setSelectedMethod("card")}
                        />
                      </StaggerItem>
                    )}
                    {paypalEnabled && (
                      <StaggerItem>
                        <PaymentMethodCard
                          method="paypal"
                          brand={<div className="flex items-center gap-3 text-[#003087]"><FaPaypal size={30} aria-hidden="true" /><span className="text-2xl font-semibold">PayPal</span></div>}
                          title="PayPal"
                          description={t("paypalDesc")}
                          buttonLabel={mobile("continuePaypal")}
                          disabled={anyLoading}
                          onClick={() => setSelectedMethod("paypal")}
                        />
                      </StaggerItem>
                    )}
                  </StaggerChildren>
                  {(vippsEnabled || stripeEnabled || paypalEnabled) && <p className="mt-4 text-sm text-center text-[var(--color-gray)]">{mobile("nextStep")}</p>}
                  {(!vippsEnabled || !paypalEnabled) && (
                    <div className="mt-6 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] divide-y divide-[var(--color-border)]">
                      {!vippsEnabled && (
                        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 p-4 sm:px-5">
                          <VippsLogo alt={mobile("vippsLogoAlt")} />
                          <div className="min-w-0 flex-1 basis-40"><p className="text-sm font-semibold text-[var(--color-dark)]">Vipps <span className="font-normal text-[var(--color-gray)]">&middot; {ui("unavailable")}</span></p><p className="text-sm text-[var(--color-gray)] mt-1">{ui("vippsUnavailable")}</p></div>
                        </div>
                      )}
                      {!paypalEnabled && (
                        <div className="flex items-start gap-3 p-4 sm:px-5">
                          <FaPaypal size={20} className="mt-0.5 shrink-0 text-[var(--color-gray)]" aria-hidden="true" />
                          <div className="min-w-0"><p className="text-sm font-semibold text-[var(--color-dark)]">PayPal <span className="font-normal text-[var(--color-gray)]">&middot; {ui("unavailable")}</span></p><p className="text-sm text-[var(--color-gray)] mt-1 leading-relaxed">{ui("paypalUnavailable")}</p></div>
                        </div>
                      )}
                    </div>
                  )}
                  {!vippsEnabled && !paypalEnabled && !stripeEnabled && (
                    <div className="mt-6 rounded-xl bg-[var(--color-surface)] p-5 text-[var(--color-gray)] text-sm leading-relaxed">
                      <p>{ui("noMethods")}</p>
                      <Link href="/contact-us" className="inline-flex mt-3 font-semibold text-[var(--color-primary)] underline underline-offset-4">{nav("contactUs")}</Link>
                    </div>
                  )}

                  <p className="text-center text-sm text-[var(--color-gray)] mt-8">
                    {ui("donationHelp")}{" "}
                    <Link
                      href="/contact-us"
                      className="link-animated text-[var(--color-gold-text)] font-medium"
                    >
                      {nav("contactUs")}
                    </Link>
                    .
                  </p>
                </motion.div>
              ) : (
                // ─── Amount form for the selected method ───────────────
                // Second step: recap the chosen method, then show amount
                // and frequency before the method-specific payment action.
                <motion.div
                  key="amount"
                  aria-busy={anyLoading}
                  onAnimationComplete={() => amountHeadingRef.current?.focus({ preventScroll: true })}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.3, ease: STRONG_OUT }}
                >
                  <div className="flex flex-wrap items-center justify-between gap-x-5 gap-y-2 rounded-2xl px-4 sm:px-5 py-3 mb-6 border border-[var(--color-border)] bg-white">
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 min-w-0">
                      <span className={selectedMethod === "vipps" ? "shrink-0" : "w-11 h-11 rounded-xl bg-[var(--color-surface)] flex items-center justify-center shrink-0"}>
                        {currentMethod!.icon}
                      </span>
                      <span className="text-sm text-[var(--color-gray)]">
                        {t("selectedMethod")}{" "}
                        <span className="font-semibold text-[var(--color-dark)]">{currentMethod!.name}</span>
                      </span>
                    </div>
                    <button
                      type="button"
                      disabled={anyLoading}
                      onClick={() => {
                        returnFocusMethodRef.current = selectedMethod;
                        setSelectedMethod(null);
                      }}
                      data-press
                      className="flex min-h-11 items-center gap-2 text-sm text-[var(--color-primary)] hover:underline underline-offset-4 shrink-0 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      <FaArrowLeft size={11} aria-hidden="true" />
                      {t("changeMethod")}
                    </button>
                  </div>

                  <div className="bg-white rounded-2xl border border-[var(--color-primary)]/15 p-5 sm:p-8 mb-6">
                    <div className="mb-6">
                      <div className="text-center text-sm text-[var(--color-gray)] mb-3">
                        {t("selectFrequency")}
                      </div>
                      <div className="relative grid grid-cols-2 gap-0 bg-[var(--color-light)] rounded-full p-1 max-w-sm mx-auto">
                        {(["once", "monthly"] as Frequency[]).map((f) => {
                          const active = frequency === f;
                          return (
                            <button
                              key={f}
                              type="button"
                              disabled={anyLoading}
                              onClick={() => setFrequency(f)}
                              aria-pressed={active}
                              data-press
                              className={`relative z-10 py-3 rounded-full text-sm font-semibold transition-colors duration-200 disabled:cursor-not-allowed disabled:opacity-60 ${
                                active
                                  ? "bg-[var(--color-primary)] text-white"
                                  : "text-[var(--color-gray)] hover:text-[var(--color-dark)]"
                              }`}
                            >
                              {f === "once" ? t("frequencyOnce") : t("frequencyMonthly")}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <h2 ref={amountHeadingRef} tabIndex={-1} className="text-2xl font-[family-name:var(--font-heading)] font-semibold mb-6 text-center">
                      {t("selectAmount")}
                    </h2>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
                      {PRESET_AMOUNTS.map((preset) => {
                        const active = !useCustom && amount === preset;
                        return (
                          <button
                            key={preset}
                            type="button"
                            disabled={anyLoading}
                            onClick={() => {
                              setAmount(preset);
                              // Mirror the preset into the custom field so
                              // the input and the selected pill always agree
                              // — previously a user who typed 220 and then
                              // clicked the 500 preset still saw 220 in the
                              // input, which read as "which one will I be
                              // charged?".
                              setCustomAmount(String(preset));
                              setUseCustom(false);
                              setErrorMsg("");
                            }}
                            aria-pressed={active}
                            data-press
                            className={`py-3 rounded-xl font-semibold text-base sm:text-lg border-2 transition-[background-color,border-color,color] duration-300 ease-out tabular-nums disabled:cursor-not-allowed disabled:opacity-60 ${
                              active
                                ? "border-[var(--color-primary)] bg-[var(--color-primary)] text-white"
                                : "border-gray-200 hover:border-[var(--color-primary)] text-[var(--color-dark)]"
                            }`}
                          >
                            {preset} kr{amountSuffix}
                          </button>
                        );
                      })}
                    </div>

                    <label htmlFor="donation-custom-amount" className="block text-sm font-semibold text-[var(--color-dark)] mb-2">{ui("customAmountLabel")}</label>
                    <div className="relative">
                      <input
                        id="donation-custom-amount"
                        type="text"
                        // Keep the raw text for strict validation; a number
                        // input accepts exponent notation and hides malformed input.
                        inputMode="numeric"
                        pattern="[0-9]*"
                        disabled={anyLoading}
                        aria-invalid={useCustom && amountInvalid}
                        aria-describedby={displayedError ? "donation-amount-error" : undefined}
                        enterKeyHint="done"
                        placeholder={t("customAmount")}
                        value={customAmount}
                        onChange={(e) => {
                          setCustomAmount(e.target.value);
                          setUseCustom(true);
                          setErrorMsg("");
                        }}
                        onFocus={() => setUseCustom(true)}
                        className={`w-full border-2 rounded-xl pl-4 pr-28 py-3 text-lg outline-none transition-colors duration-200 tabular-nums disabled:cursor-not-allowed disabled:opacity-60 ${
                          useCustom
                            ? "border-[var(--color-primary)]"
                            : "border-gray-200 focus:border-[var(--color-primary)]"
                        }`}
                      />
                      <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[var(--color-gray)] font-medium pointer-events-none select-none">
                        NOK{amountSuffix}
                      </span>
                    </div>

                    <div className="min-h-[1.75rem] mt-3" aria-live="polite">
                      <AnimatePresence mode="wait">
                        {displayedError && (
                          <motion.p
                            id="donation-amount-error"
                            key={displayedError}
                            role="alert"
                            initial={{ opacity: 0, y: -4 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.18, ease: STRONG_OUT }}
                            className="text-red-700 text-sm text-center"
                          >
                            {displayedError}
                          </motion.p>
                        )}
                      </AnimatePresence>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={currentMethod!.handler}
                    disabled={anyLoading || amountInvalid}
                    data-press
                    className="w-full py-4 bg-[var(--color-primary)] text-white rounded-xl font-semibold text-base flex items-center justify-center gap-2 transition-colors hover:bg-[var(--color-dark)] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {currentMethod!.loading ? (
                      <Spinner size={20} />
                    ) : (
                      currentMethod!.payLabel
                    )}
                  </button>

                  <p className="text-center text-sm text-[var(--color-gray)] mt-6">
                    {selectedMethod === "vipps" && frequency === "monthly" ? <>{t("agreementNotice")}{" "}<Link href="/donation-agreement" className="link-animated text-[var(--color-gold-text)] font-medium">{t("agreementLink")}</Link>.</> : <>
                    {ui("donationHelp")}{" "}
                    <Link
                      href="/contact-us"
                      className="link-animated text-[var(--color-gold-text)] font-medium"
                    >
                      {nav("contactUs")}
                    </Link>
                    .
                    </>}
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </FadeIn>
        </div>
      </section>

      {/* Where the money goes — content depth + transparency.
          Doubles as topical content for "doner islam norge" / "muslimsk
          veldedighet norge" queries that the form-only page couldn't cover. */}
      <section className="section-py-sm bg-[var(--color-light)]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <FadeIn>
            <h2 className="text-3xl md:text-4xl font-[family-name:var(--font-heading)] font-semibold text-[var(--color-dark)] mb-4 text-center">
              {t("whyTitle")}
            </h2>
            <p className="text-[var(--color-gray)] leading-relaxed text-center max-w-3xl mx-auto mb-12">
              {t("whyIntro")}
            </p>
          </FadeIn>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-10">
            {(["whyUse1", "whyUse2", "whyUse3"] as const).map((key, i) => (
              <FadeIn key={key} delay={i * 0.07}>
                <div className="motion-card bg-white border border-gray-100 rounded-2xl p-6 h-full">
                  <h3 className="text-lg font-[family-name:var(--font-heading)] font-semibold mb-3 text-[var(--color-dark)]">
                    {t(`${key}Title` as "whyUse1Title")}
                  </h3>
                  <p className="text-[var(--color-gray)] text-sm leading-relaxed">
                    {t(`${key}Text` as "whyUse1Text")}
                  </p>
                </div>
              </FadeIn>
            ))}
          </div>
          <FadeIn>
            <div className="motion-card bg-white border border-[var(--color-primary)]/30 rounded-2xl p-6 sm:p-8 max-w-3xl mx-auto">
              <h3 className="text-lg font-[family-name:var(--font-heading)] font-semibold mb-3 text-[var(--color-dark)]">
                {t("transparencyTitle")}
              </h3>
              <p className="text-[var(--color-gray)] leading-relaxed text-sm">
                {t("transparencyText")}
              </p>
            </div>
          </FadeIn>
        </div>
      </section>
    </>
  );
}
