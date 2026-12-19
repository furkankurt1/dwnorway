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
import { dawahMedia } from "@/config/media";
import { parseDonationAmount, isValidDonationAmount } from "@/lib/donation-amount";
import { FaPaypal } from "react-icons/fa";
import { HiArrowLeft, HiArrowRight, HiOutlineCreditCard } from "react-icons/hi";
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
function VippsLogo({ alt, size = "default" }: { alt: string; size?: "default" | "card" | "small" }) {
  const width = size === "small" ? "w-24" : size === "card" ? "w-28 md:w-36" : "w-36";
  return <Image src="/images/brands/vipps-payment-badge.svg" alt={alt} width={144} height={91} sizes="144px" className={`h-auto shrink-0 ${width}`} />;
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
    <div className="motion-card group relative flex h-full flex-col rounded-2xl border border-[var(--color-border)] bg-white p-5 has-[button:disabled]:opacity-60 sm:p-6">
      <div className="mb-3 flex min-h-16 items-center justify-between gap-4 md:mb-4 md:min-h-24">
        {brand}
        <span aria-hidden="true" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--color-light)] text-[var(--color-primary)] transition-colors duration-150 group-hover:bg-[var(--color-primary)] group-hover:text-white md:hidden"><HiArrowRight size={13} /></span>
      </div>
      <h3 className="sr-only">{title}</h3>
      <p className="grow text-[0.9375rem] leading-relaxed text-[var(--color-gray)]">{description}</p>
      {/* The button stretches over the whole card so the full surface is one
          large tap target on phones; its label stays the accessible name. */}
      <button id={`donation-method-${method}`} type="button" disabled={disabled} onClick={onClick} className="mt-4 flex min-h-11 w-full items-center justify-between gap-3 rounded-full text-left text-[0.9375rem] font-semibold text-[var(--color-primary)] after:absolute after:inset-0 after:rounded-2xl after:content-[''] focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-[var(--color-gold-dark)] disabled:cursor-not-allowed md:mt-6 md:bg-[var(--color-primary)] md:px-5 md:text-white md:group-hover:bg-[var(--color-primary-hover)]">
        <span>{buttonLabel}</span>
        <HiArrowRight size={12} className="hidden shrink-0 md:block" aria-hidden="true" />
      </button>
    </div>
  );
}

export default function DonatePage() {
  const t = useTranslations("donate");
  const ui = useTranslations("donationUi");
  const mobile = useTranslations("mobileDonation");
  const nav = useTranslations("nav");
  const photoAlt = useTranslations("refreshMedia");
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
      icon: <HiOutlineCreditCard size={18} className="text-[var(--color-primary)]" aria-hidden="true" />,
      payLabel: t("card"),
      loading: stripeLoading,
      handler: handleStripe,
    },
  };
  const currentMethod = selectedMethod ? methodMeta[selectedMethod] : null;

  return (
    <>
      <Breadcrumb items={[{ label: nav("donate") }]} />

      <PageIntro compact eyebrow={nav("donate")} title={t("title")} description={t("intro")} />

      <section className="pb-14 pt-6 md:pb-20 md:pt-14">
        <div className="site-container max-w-[60rem]">
          <FadeIn>
            <AnimatePresence>
              {failedStatus && (
                <motion.div
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.25, ease: STRONG_OUT }}
                  role="alert" className="mb-8 rounded-2xl border border-red-200 bg-red-50 p-4 text-center text-red-800"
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
                      className="flex min-h-11 items-center gap-2 rounded-full pr-3 text-sm font-semibold text-[var(--color-primary)]"
                    >
                      <HiArrowLeft size={12} aria-hidden="true" />
                      {t("backToOptions")}
                    </button>
                    <span className="text-sm font-semibold text-[var(--color-dark)] tabular-nums">
                      {effectiveAmount} kr{amountSuffix}
                    </span>
                  </div>
                  <div className="-mx-4 overflow-hidden border-y border-[var(--color-border)] bg-white sm:mx-0 sm:rounded-3xl sm:border">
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
                  <div className="mb-6 md:mb-8 md:text-center">
                    <h2 className="mb-2 text-[clamp(1.75rem,3.2vw,2.5rem)] leading-tight text-[var(--color-primary)]">
                      {t("chooseMethodTitle")}
                    </h2>
                    <p className="max-w-xl text-[var(--color-gray)] md:mx-auto">
                      {t("chooseMethodIntro")}
                    </p>
                  </div>

                  <StaggerChildren className="grid grid-cols-1 gap-3 md:grid-cols-[repeat(auto-fit,minmax(220px,1fr))] md:gap-4">
                    {!vippsDisabled && (
                      <StaggerItem>
                        <PaymentMethodCard
                          method="vipps"
                          brand={<VippsLogo alt={mobile("vippsLogoAlt")} size="card" />}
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
                                <HiOutlineCreditCard size={22} aria-hidden="true" />
                                <span className="font-[family-name:var(--font-heading)] text-[1.625rem] leading-none">{mobile("card")}</span>
                              </div>
                              <div className="mt-2.5 flex items-center gap-4 text-[var(--color-dark)] md:mt-3">
                                <SiVisa size={34} aria-label="Visa" />
                                <SiMastercard size={28} aria-label="Mastercard" />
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
                          brand={<div className="flex items-center gap-3 text-[#003087]"><FaPaypal size={26} aria-hidden="true" /><span className="text-[1.625rem] font-semibold leading-none">PayPal</span></div>}
                          title="PayPal"
                          description={t("paypalDesc")}
                          buttonLabel={mobile("continuePaypal")}
                          disabled={anyLoading}
                          onClick={() => setSelectedMethod("paypal")}
                        />
                      </StaggerItem>
                    )}
                  </StaggerChildren>
                  {(vippsEnabled || stripeEnabled || paypalEnabled) && <p className="mt-4 text-sm text-[var(--color-gray)] md:text-center">{mobile("nextStep")}</p>}
                  {(!vippsEnabled || !paypalEnabled) && (
                    <div className="mt-6 divide-y divide-[var(--color-border)] rounded-2xl border border-dashed border-[var(--color-border)]">
                      {!vippsEnabled && (
                        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 p-4 sm:px-5">
                          <VippsLogo alt={mobile("vippsLogoAlt")} size="small" />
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

                  <p className="mt-8 text-sm text-[var(--color-gray)] md:text-center">
                    {ui("donationHelp")}{" "}
                    <Link
                      href="/contact-us"
                      className="text-link"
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
                  <div className="mb-3 flex items-center justify-between gap-3 rounded-2xl border border-[var(--color-border)] bg-white py-1.5 pl-3 pr-1.5 sm:pl-5">
                    <div className="flex min-w-0 items-center gap-3">
                      <span className={selectedMethod === "vipps" ? "shrink-0 [&_img]:w-14 sm:[&_img]:w-20" : "flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--color-light)]"}>
                        {currentMethod!.icon}
                      </span>
                      <span className="truncate text-sm text-[var(--color-gray)]">
                        <span className="sr-only sm:not-sr-only">{t("selectedMethod")}{" "}</span>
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
                      className="flex min-h-11 shrink-0 items-center gap-2 rounded-full px-3 text-sm font-semibold text-[var(--color-primary)] hover:bg-[var(--color-light)] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      <HiArrowLeft size={11} aria-hidden="true" />
                      {t("changeMethod")}
                    </button>
                  </div>

                  <div className="mb-4 rounded-3xl border border-[var(--color-border)] bg-white p-4 sm:p-8">
                    <div className="mb-6">
                      <div className="mb-3 text-sm font-semibold text-[var(--color-dark)] sm:text-center">
                        {t("selectFrequency")}
                      </div>
                      <div className="relative grid grid-cols-2 gap-0 rounded-full bg-[var(--color-light)] p-1 sm:mx-auto sm:max-w-sm">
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
                              className={`relative z-10 min-h-12 rounded-full text-[0.9375rem] font-semibold transition-colors duration-200 disabled:cursor-not-allowed disabled:opacity-60 ${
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

                    <h2 ref={amountHeadingRef} tabIndex={-1} className="mb-3 mt-6 text-[1.5rem] sm:mb-4 sm:mt-8 sm:text-[1.75rem] leading-tight text-[var(--color-primary)] focus:outline-none sm:mb-6 sm:text-center">
                      {t("selectAmount")}
                    </h2>

                    <div className="mb-6 grid grid-cols-2 gap-2.5 sm:grid-cols-4 sm:gap-3">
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
                            className={`min-h-14 rounded-2xl border text-lg font-semibold sm:min-h-16 tabular-nums transition-[background-color,border-color,color] duration-200 ease-out disabled:cursor-not-allowed disabled:opacity-60 sm:min-h-[4.5rem] sm:text-xl ${
                              active
                                ? "border-[var(--color-primary)] bg-[var(--color-primary)] text-white"
                                : "border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-dark)] hover:border-[var(--color-primary)]"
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
                        className={`min-h-14 w-full rounded-2xl border bg-white py-3 pl-4 pr-24 text-lg tabular-nums outline-none transition-[border-color,box-shadow] duration-200 disabled:cursor-not-allowed disabled:opacity-60 focus:shadow-[0_0_0_3px_rgb(15_59_51/.12)] ${
                          useCustom
                            ? "border-[var(--color-primary)]"
                            : "border-[var(--color-border)] focus:border-[var(--color-primary)]"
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
                            className="text-sm text-red-700 sm:text-center"
                          >
                            {displayedError}
                          </motion.p>
                        )}
                      </AnimatePresence>
                    </div>
                  </div>

                  {/* On phones the pay action stays pinned above the home bar while
                      the amount is chosen; on wider screens it sits in flow. */}
                  <div className="sticky bottom-0 z-10 -mx-4 border-t border-[var(--color-border)] bg-[var(--color-surface)]/90 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur-md sm:static sm:mx-0 sm:border-0 sm:bg-transparent sm:p-0 sm:backdrop-blur-none">
                    <button
                      type="button"
                      onClick={currentMethod!.handler}
                      disabled={anyLoading || amountInvalid}
                      data-press
                      className="action-button flex min-h-14 w-full items-center justify-between gap-3 rounded-full bg-[var(--color-primary)] px-6 text-base font-semibold text-white shadow-[0_16px_32px_-18px_rgb(11_38_33/.7)] hover:bg-[var(--color-primary-hover)] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {currentMethod!.loading ? (
                        <span className="flex w-full justify-center"><Spinner size={20} /></span>
                      ) : (
                        <>
                          <span>{currentMethod!.payLabel}</span>
                          {!amountInvalid && <span className="tabular-nums text-white/80">{effectiveAmount} kr{amountSuffix}</span>}
                        </>
                      )}
                    </button>
                  </div>

                  <p className="mt-4 text-sm leading-relaxed text-[var(--color-gray)] sm:mt-6 sm:text-center">
                    {selectedMethod === "vipps" && frequency === "monthly" ? <>{t("agreementNotice")}{" "}<Link href="/donation-agreement" className="text-link">{t("agreementLink")}</Link>.</> : <>
                    {ui("donationHelp")}{" "}
                    <Link
                      href="/contact-us"
                      className="text-link"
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
      <section className="section-py bg-[var(--color-light)]">
        <div className="site-container">
          <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] md:items-end md:gap-12">
            <h2 className="text-[clamp(2rem,3.6vw,2.75rem)] leading-[1.1] text-[var(--color-primary)]">
              {t("whyTitle")}
            </h2>
            <p className="max-w-2xl leading-relaxed text-[var(--color-gray)]">
              {t("whyIntro")}
            </p>
          </div>
          <ul className="mt-10 grid grid-cols-1 border-t border-[var(--color-primary)]/15 md:grid-cols-3 md:gap-8 md:border-t-0">
            {(["whyUse1", "whyUse2", "whyUse3"] as const).map((key, index) => (
              <li key={key} className="grid grid-cols-[6.5rem_minmax(0,1fr)] gap-4 border-b border-[var(--color-primary)]/15 py-6 sm:grid-cols-[9rem_minmax(0,1fr)] sm:gap-6 md:block md:border-b-0 md:border-t-0 md:py-0">
                <figure className="relative aspect-[4/5] overflow-hidden rounded-2xl md:mb-5 md:aspect-[4/3]">
                  <Image src={dawahMedia.donationUses[index].src} alt={photoAlt(dawahMedia.donationUses[index].altKey)} fill sizes="(max-width: 767px) 9rem, 33vw" className="object-cover" style={{ objectPosition: dawahMedia.donationUses[index].objectPosition }} />
                </figure>
                <div>
                <h3 className="mb-2 text-[1.375rem] leading-snug text-[var(--color-primary)]">
                  {t(`${key}Title` as "whyUse1Title")}
                </h3>
                <p className="leading-relaxed text-[var(--color-gray)]">
                  {t(`${key}Text` as "whyUse1Text")}
                </p>
                </div>
              </li>
            ))}
          </ul>
          <div className="mt-8 rounded-3xl bg-white p-6 sm:p-8 md:mt-12 md:grid md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] md:gap-12">
            <h3 className="mb-3 text-[1.375rem] leading-snug text-[var(--color-primary)] md:mb-0">
              {t("transparencyTitle")}
            </h3>
            <p className="leading-relaxed text-[var(--color-gray)]">
              {t("transparencyText")}
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
