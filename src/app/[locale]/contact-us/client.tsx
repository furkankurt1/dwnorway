"use client";

import { Suspense, useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { useSearchParams } from "next/navigation";
import Script from "next/script";
import Image from "next/image";
import PhotoFrame from "@/components/PhotoFrame";
import { useTranslations, useLocale } from "next-intl";
import CopyButton from "@/components/CopyButton";
import Spinner from "@/components/Spinner";
import Breadcrumb from "@/components/Breadcrumb";
import PageIntro from "@/components/ui/PageIntro";
import { siteConfig } from "@/config/site";
import { dawahMedia } from "@/config/media";
import { FaFacebookF, FaInstagram, FaYoutube, FaTiktok } from "react-icons/fa";
import { HiCheck } from "react-icons/hi";
import { CONTACT_LIMITS, CONTACT_MIN, MAX_LINKS, validateContact, type ContactField } from "@/lib/contact-rules";

const TURNSTILE_SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
const TOPICS = ["general", "quran", "mentor", "prayer-mat", "volunteer"] as const;
type Topic = (typeof TOPICS)[number];
type FormStatus = "idle" | "sending" | "sent" | "error";
type FieldErrors = Record<string, string>;

declare global {
  interface Window {
    turnstile?: {
      render: (selector: string | HTMLElement, options: {
        sitekey: string;
        callback?: (token: string) => void;
        "error-callback"?: () => void;
        "expired-callback"?: () => void;
        theme?: "light" | "dark" | "auto";
        language?: string;
        action?: string;
        size?: "normal" | "flexible" | "compact";
      }) => string;
      reset: (widgetId?: string) => void;
      remove: (widgetId?: string) => void;
    };
  }
}

// Isolate the URL reader so the contact page can keep its server-rendered HTML.
function ContactTopic({ onTopic }: { onTopic: (topic: Topic) => void }) {
  const searchParams = useSearchParams();
  const topic = searchParams.get("topic");
  useEffect(() => {
    if (topic && TOPICS.includes(topic as Topic)) onTopic(topic as Topic);
  }, [topic, onTopic]);
  return null;
}

const inputClass = "min-h-[52px] w-full min-w-0 max-w-full rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-3 focus:bg-white text-[var(--color-dark)] outline-none transition-colors focus:border-[var(--color-primary)] focus:ring-2 focus:ring-[var(--color-primary)]/20 aria-invalid:border-red-600";

function focusFeedback(element: Pick<HTMLElement, "focus" | "getBoundingClientRect" | "scrollIntoView"> | null) {
  if (!element) return;
  element.focus({ preventScroll: true });
  const bounds = element.getBoundingClientRect();
  const headerBottom = document.querySelector("header")?.getBoundingClientRect().bottom ?? 0;
  if (bounds.top < headerBottom + 24 || bounds.bottom > window.innerHeight - 24) {
    element.scrollIntoView({ block: "center", behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
  }
}

export default function ContactUsPage() {
  const t = useTranslations("contact");
  const nav = useTranslations("nav");
  const r = useTranslations("refreshFlows.contact");
  const v = useTranslations("refreshFlows.contact.validation");
  const fieldLabel = (field: string) => ({ name: t("name"), email: t("email"), message: t("message"), language: r("language"), address: r("deliveryAddress"), phone: t("phoneLabel"), country: t("country"), city: r("city") } as Record<string, string>)[field] ?? field;
  /** One clear, field-specific message for each rule in contact-rules.ts. */
  const issueMessage = (field: string, reason: string) => {
    const label = fieldLabel(field);
    if (reason === "required") return r("requiredField", { label });
    if (reason === "too_short") return v("tooShort", { label, min: CONTACT_MIN[field as keyof typeof CONTACT_MIN] ?? 0 });
    if (reason === "too_long") return v("tooLong", { label, max: CONTACT_LIMITS[field as ContactField] ?? 0 });
    if (reason === "too_many_links") return v("tooManyLinks", { max: MAX_LINKS });
    if (field === "email") return t("errorInvalidEmail");
    if (field === "name") return v("nameInvalid");
    if (field === "phone") return v("phoneInvalid");
    return v("textInvalid");
  };
  const media = useTranslations("refreshMedia");
  const locale = useLocale();
  const [topic, setTopic] = useState<Topic>("general");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<FormStatus>("idle");
  const [submittedEmail, setSubmittedEmail] = useState("");
  const [errorCode, setErrorCode] = useState("");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [turnstileToken, setTurnstileToken] = useState("");
  const [availability, setAvailability] = useState<{ available: boolean; captchaRequired: boolean } | null>(null);
  const [securityFailed, setSecurityFailed] = useState(false);
  const [readinessAttempt, setReadinessAttempt] = useState(0);
  const sendingRef = useRef(false);
  const requestRef = useRef<{ fingerprint: string; requestId: string } | null>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const formHeadingRef = useRef<HTMLHeadingElement>(null);
  const successHeadingRef = useRef<HTMLHeadingElement>(null);
  const errorSummaryRef = useRef<HTMLDivElement>(null);
  const focusNewMessageRef = useRef(false);
  const focusErrorRef = useRef(false);
  const focusFieldRef = useRef<string | null>(null);
  const turnstileContainerRef = useRef<HTMLDivElement | null>(null);
  const turnstileWidgetIdRef = useRef<string | null>(null);
  const formVisible = status !== "sent";

  useEffect(() => {
    if (status === "sent") {
      focusFeedback(successHeadingRef.current);
    } else if (status === "error" && focusErrorRef.current) {
      focusErrorRef.current = false;
      const field = focusFieldRef.current ? formRef.current?.elements.namedItem(focusFieldRef.current) : null;
      focusFeedback(field instanceof HTMLInputElement || field instanceof HTMLTextAreaElement || field instanceof HTMLSelectElement ? field : errorSummaryRef.current);
      focusFieldRef.current = null;
    } else if (status === "idle" && focusNewMessageRef.current) {
      focusNewMessageRef.current = false;
      focusFeedback(formHeadingRef.current);
    }
  }, [status, fieldErrors]);

  useEffect(() => {
    const controller = new AbortController();
    let disposed = false;
    const timeout = window.setTimeout(() => controller.abort(), 10000);
    fetch("/api/contact", { cache: "no-store", signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error("unavailable");
        const body: unknown = await response.json();
        if (!body || typeof body !== "object" || !("available" in body) || !("captchaRequired" in body) || typeof body.available !== "boolean" || typeof body.captchaRequired !== "boolean") throw new Error("unavailable");
        setAvailability({ available: body.available, captchaRequired: body.captchaRequired });
      })
      .catch(() => { if (!disposed) setAvailability({ available: false, captchaRequired: true }); })
      .finally(() => window.clearTimeout(timeout));
    return () => { disposed = true; window.clearTimeout(timeout); controller.abort(); };
  }, [readinessAttempt]);

  const changeTopic = useCallback((nextTopic: Topic) => {
    setTopic(nextTopic);
    setMessage((current) => !current || TOPICS.some((item) => current === r(`templates.${item}`)) ? r(`templates.${nextTopic}`) : current);
    setFieldErrors({});
    setStatus("idle");
  }, [r]);

  const renderTurnstile = useCallback(() => {
    if (!formVisible || !availability?.available || !availability.captchaRequired || !TURNSTILE_SITE_KEY || !window.turnstile || !turnstileContainerRef.current || turnstileWidgetIdRef.current) return;
    try { turnstileWidgetIdRef.current = window.turnstile.render(turnstileContainerRef.current, {
      sitekey: TURNSTILE_SITE_KEY,
      callback: (token) => { setTurnstileToken(token); setSecurityFailed(false); },
      "error-callback": () => { setTurnstileToken(""); setSecurityFailed(true); },
      "expired-callback": () => setTurnstileToken(""),
      theme: "light",
      language: locale === "no" ? "nb" : "en",
      action: "contact",
      size: "compact",
    }); } catch { setSecurityFailed(true); }
  }, [locale, availability, formVisible]);

  useEffect(() => {
    renderTurnstile();
    return () => {
      if (turnstileWidgetIdRef.current && window.turnstile) {
        window.turnstile.remove(turnstileWidgetIdRef.current);
        turnstileWidgetIdRef.current = null;
      }
    };
  }, [renderTurnstile]);

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (sendingRef.current || status === "sent" || !availability?.available) return;
    const form = event.currentTarget;
    const fd = new FormData(form);
    const value = (name: string) => String(fd.get(name) ?? "").trim();
    const errors: FieldErrors = {};
    const issues = validateContact({
      name: value("name"), email: value("email"), country: value("country"), phone: value("phone"),
      message: value("message"), language: value("language"), address: value("address"), city: value("city"),
    }, topic);
    for (const [field, reason] of Object.entries(issues)) errors[field] = issueMessage(field, reason);
    setFieldErrors(errors);
    if (Object.keys(errors).length) {
      focusErrorRef.current = true;
      setStatus("error");
      setErrorCode("validation");
      const firstInvalid = Array.from(form.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>("input, textarea"))
        .find((field) => errors[field.name]);
      focusFieldRef.current = firstInvalid?.name ?? null;
      return;
    }
    if (availability.captchaRequired && !turnstileToken) {
      focusErrorRef.current = true;
      setErrorCode("turnstile_missing");
      setStatus("error");
      return;
    }
    setStatus("sending");
    sendingRef.current = true;
    setErrorCode("");
    const data = {
      name: value("name"), email: value("email"), country: value("country"), phone: value("phone"),
      message: value("message"), topic, locale, language: value("language"), address: value("address"), city: value("city"), website: String(fd.get("website") ?? ""),
    };
    const fingerprint = JSON.stringify(data);
    try {
      if (!requestRef.current || requestRef.current.fingerprint !== fingerprint) requestRef.current = { fingerprint, requestId: crypto.randomUUID() };
      const response = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, signal: AbortSignal.timeout(30000), body: JSON.stringify({ ...data, requestId: requestRef.current.requestId, "cf-turnstile-response": turnstileToken }) });
      const body = (await response.json().catch(() => null)) as { error?: string; field?: string; reason?: string; success?: boolean } | null;
      if (!response.ok || body?.success !== true || body.error) {
        if (body?.field) {
          const field = form.elements.namedItem(body.field);
          if (field instanceof HTMLInputElement || field instanceof HTMLTextAreaElement) {
            focusFieldRef.current = body.field;
            const reason = body.reason ?? (body.error === "missing_fields" ? "required" : body.error === "too_long" ? "too_long" : body.error === "invalid_email" ? "invalid" : "");
            setFieldErrors({ [body.field]: reason ? issueMessage(body.field, reason) : r("checkField") });
          }
        }
        throw new Error(body?.error || "send_failed");
      }
      setSubmittedEmail(data.email);
      setStatus("sent");
      form.reset();
      setMessage("");
      requestRef.current = null;
      setTurnstileToken("");
    } catch (error) {
      focusErrorRef.current = true;
      const code = error instanceof Error ? error.message : "send_failed";
      setErrorCode(code);
      setStatus("error");
      if (code === "invalid_email") {
        focusFieldRef.current = "email";
        setFieldErrors({ email: t("errorInvalidEmail") });
      }
      if (turnstileWidgetIdRef.current && window.turnstile) window.turnstile.reset(turnstileWidgetIdRef.current);
      setTurnstileToken("");
    } finally {
      sendingRef.current = false;
    }
  };

  const socialLinks = [
    { icon: FaFacebookF, href: siteConfig.social.facebook, label: "Facebook" },
    { icon: FaInstagram, href: siteConfig.social.instagram, label: "Instagram" },
    { icon: FaYoutube, href: siteConfig.social.youtube, label: "YouTube" },
    { icon: FaTiktok, href: siteConfig.social.tiktok, label: "TikTok" },
  ].filter((item) => item.href);

  const errorMessage = () => {
    if (errorCode === "validation") return r("checkFields");
    if (errorCode === "invalid_field") return r("checkFields");
    const codeMap: Record<string, string> = { too_long: "errorTooLong", invalid_email: "errorInvalidEmail", missing_fields: "errorMissingFields", rate_limited: "errorRateLimited", turnstile_failed: "errorTurnstile", turnstile_missing: "errorTurnstile", mail_unavailable: "errorMailUnavailable" };
    return t(codeMap[errorCode] ?? "error");
  };

  const fieldError = (name: string) => fieldErrors[name] ? <p id={`${name}-error`} className="text-sm text-red-800 mt-2">{fieldErrors[name]}</p> : null;

  const startNewMessage = () => {
    focusNewMessageRef.current = true;
    setSubmittedEmail("");
    setMessage(r(`templates.${topic}`));
    setFieldErrors({});
    setErrorCode("");
    setSecurityFailed(false);
    setTurnstileToken("");
    setStatus("idle");
  };

  return (
    <>
      <Suspense fallback={null}><ContactTopic onTopic={changeTopic} /></Suspense>
      {availability?.available && availability.captchaRequired && TURNSTILE_SITE_KEY && <Script src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit" strategy="afterInteractive" onReady={renderTurnstile} onError={() => setSecurityFailed(true)} />}
      <Breadcrumb items={[{ label: nav("contactUs") }]} />
      <PageIntro eyebrow={r("eyebrow")} title={t("title")} description={r("intro")} />

      <section className="px-4 sm:px-6 pt-8 pb-14 md:pb-20 [overflow-wrap:anywhere]">
        <div className="max-w-6xl mx-auto grid lg:grid-cols-[1.4fr_0.8fr] gap-10 lg:gap-16 items-start">
          <div id="contact-form" className="min-w-0 max-w-full scroll-mt-28 rounded-3xl border border-[var(--color-border)] bg-white p-5 shadow-[0_24px_48px_-36px_rgb(11_38_33/.35)] sm:p-8">
            {status === "sent" ? <div role="status" aria-live="polite" aria-atomic="true" data-contact-success className="py-5 sm:py-8">
              <span aria-hidden="true" className="mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-[var(--color-primary)] text-white"><HiCheck size={36} /></span>
              <h2 ref={successHeadingRef} tabIndex={-1} className="text-3xl font-[family-name:var(--font-heading)] font-medium leading-tight text-[var(--color-primary)] outline-none">{r("successTitle")}</h2>
              <p className="mt-4 max-w-xl text-lg leading-relaxed text-[var(--color-dark)]">{r("successText")}</p>
              <div className="mt-7 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
                <h3 className="font-medium text-[var(--color-dark)]">{r("successReplyTitle")}</h3>
                <p className="mt-2 text-[var(--color-gray)] leading-relaxed">{r("successReplyText")}</p>
                <p className="mt-2 break-all font-semibold text-[var(--color-primary)]">{submittedEmail}</p>
              </div>
              <button type="button" onClick={startNewMessage} className="mt-7 inline-flex min-h-12 items-center justify-center rounded-full border border-[var(--color-primary)] px-6 py-3 font-semibold text-[var(--color-primary)] transition-colors hover:bg-white">{r("newMessage")}</button>
            </div> : <>
            <h2 ref={formHeadingRef} tabIndex={-1} className="text-2xl font-[family-name:var(--font-heading)] font-medium text-[var(--color-dark)] mb-2 outline-none">{t("formTitle")}</h2>
            <p className="text-sm text-[var(--color-gray)] mb-6">{r("requiredNote")}</p>
            {!availability && <p role="status" className="text-sm text-[var(--color-gray)] mb-5">{r("checkingForm")}</p>}
            {availability && !availability.available && <div role="status" className="mb-6 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4"><p className="text-[var(--color-dark)] leading-relaxed">{r("formUnavailable")}</p><div className="flex flex-wrap gap-x-5 gap-y-2 mt-3 [&_a]:inline-flex [&_a]:min-h-[44px] [&_a]:items-center"><a href={`mailto:${siteConfig.email}`} className="font-semibold text-[var(--color-primary)] underline underline-offset-4">{r("emailInstead")}</a><a href={`tel:${siteConfig.phone}`} className="font-semibold text-[var(--color-primary)] underline underline-offset-4">{r("callInstead")}</a><button type="button" className="min-h-[44px] text-sm font-semibold text-[var(--color-primary)] underline underline-offset-4" onClick={() => { setAvailability(null); setReadinessAttempt((current) => current + 1); }}>{r("retryAvailability")}</button></div></div>}
            <form ref={formRef} className="min-w-0 space-y-5" onSubmit={onSubmit} noValidate onChange={(event) => {
              const target = event.target;
              if (!(target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement || target instanceof HTMLSelectElement)) return;
              const name = target.name;
              if (fieldErrors[name]) setFieldErrors((current) => { const next = { ...current }; delete next[name]; return next; });
            }}>
              <fieldset disabled={status === "sending"} aria-busy={status === "sending"} className="space-y-5 min-w-0">
              <div aria-hidden="true" className="absolute -left-[10000px] top-auto h-px w-px overflow-hidden">
                <label htmlFor="website">{r("website")}</label><input type="text" id="website" name="website" tabIndex={-1} autoComplete="off" defaultValue="" />
              </div>
              <div>
                <label htmlFor="topic" className="block text-sm font-semibold text-[var(--color-dark)] mb-2">{r("topic")}</label>
                <select id="topic" name="topic" value={topic} onChange={(event) => changeTopic(event.target.value as Topic)} className={inputClass} aria-describedby="topic-help">
                  {TOPICS.map((item) => <option key={item} value={item}>{r(`topics.${item}`)}</option>)}
                </select>
                <p id="topic-help" className="text-sm text-[var(--color-gray)] leading-relaxed mt-2">{r(`help.${topic}`)}</p>
              </div>
              <div className="grid sm:grid-cols-2 gap-5">
                {[
                  { id: "name", type: "text", maxLength: CONTACT_LIMITS.name, autoComplete: "name" },
                  { id: "email", type: "email", maxLength: CONTACT_LIMITS.email, autoComplete: "email", inputMode: "email" as const, autoCapitalize: "none", spellCheck: false },
                ].map((field) => <div key={field.id}><label htmlFor={field.id} className="block text-sm font-semibold text-[var(--color-dark)] mb-2">{t(field.id)} *</label><input {...field} name={field.id} required aria-required="true" aria-invalid={Boolean(fieldErrors[field.id])} aria-describedby={fieldErrors[field.id] ? `${field.id}-error` : undefined} className={inputClass} />{fieldError(field.id)}</div>)}
              </div>
              {(topic === "quran" || topic === "mentor") && <div><label htmlFor="language" className="block text-sm font-semibold text-[var(--color-dark)] mb-2">{r("language")} {topic === "quran" ? "*" : r("optional")}</label><input id="language" name="language" type="text" maxLength={CONTACT_LIMITS.language} required={topic === "quran"} aria-invalid={Boolean(fieldErrors.language)} aria-describedby={fieldErrors.language ? "language-error language-help" : "language-help"} className={inputClass} /><p id="language-help" className="text-sm text-[var(--color-gray)] mt-2">{r("languageHelp")}</p>{fieldError("language")}</div>}
              {topic === "quran" && <div><label htmlFor="address" className="block text-sm font-semibold text-[var(--color-dark)] mb-2">{r("deliveryAddress")} *</label><textarea id="address" name="address" rows={3} maxLength={CONTACT_LIMITS.address} autoComplete="street-address" required aria-required="true" aria-invalid={Boolean(fieldErrors.address)} aria-describedby={fieldErrors.address ? "address-error address-help" : "address-help"} className={inputClass} /><p id="address-help" className="text-sm text-[var(--color-gray)] mt-2">{r("addressHelp")}</p>{fieldError("address")}</div>}
              {(topic === "mentor" || topic === "prayer-mat" || topic === "volunteer") && <div><label htmlFor="city" className="block text-sm font-semibold text-[var(--color-dark)] mb-2">{r("city")} {r("optional")}</label><input id="city" name="city" type="text" autoComplete="address-level2" maxLength={CONTACT_LIMITS.city} aria-invalid={Boolean(fieldErrors.city)} aria-describedby={fieldErrors.city ? "city-error" : undefined} className={inputClass} />{fieldError("city")}</div>}
              <div><label htmlFor="message" className="block text-sm font-semibold text-[var(--color-dark)] mb-2">{t("message")} *</label><textarea id="message" name="message" rows={5} required aria-required="true" value={message} onChange={(event) => setMessage(event.target.value)} maxLength={CONTACT_LIMITS.message} aria-invalid={Boolean(fieldErrors.message)} aria-describedby={fieldErrors.message ? "message-error message-count" : "message-count"} className={inputClass} /><p id="message-count" className={`mt-1.5 text-right text-xs tabular-nums ${Array.from(message).length > CONTACT_LIMITS.message * 0.9 ? "text-[var(--color-gold-text)]" : "text-[var(--color-gray)]"}`}>{v("counter", { count: Array.from(message).length, max: CONTACT_LIMITS.message })}</p>{fieldError("message")}</div>
              <div className="grid sm:grid-cols-2 gap-5">
                <div><label htmlFor="country" className="block text-sm font-semibold text-[var(--color-dark)] mb-2">{t("country")} {r("optional")}</label><input type="text" id="country" name="country" maxLength={CONTACT_LIMITS.country} autoComplete="country-name" aria-invalid={Boolean(fieldErrors.country)} aria-describedby={fieldErrors.country ? "country-error" : undefined} className={inputClass} />{fieldError("country")}</div>
                <div><label htmlFor="phone" className="block text-sm font-semibold text-[var(--color-dark)] mb-2">{t("phone")}</label><input type="tel" id="phone" name="phone" autoComplete="tel" inputMode="tel" maxLength={CONTACT_LIMITS.phone} aria-invalid={Boolean(fieldErrors.phone)} aria-describedby={fieldErrors.phone ? "phone-error" : undefined} className={inputClass} />{fieldError("phone")}</div>
              </div>
              {availability?.available && availability.captchaRequired && TURNSTILE_SITE_KEY && <div ref={turnstileContainerRef} tabIndex={-1} className="min-h-[140px] min-w-0" />}
              {securityFailed && <p role="alert" className="text-sm text-red-800">{r("securityUnavailable")} <a href={`mailto:${siteConfig.email}`} className="underline underline-offset-4">{r("emailInstead")}</a></p>}
              {status === "error" && <div ref={errorSummaryRef} tabIndex={-1} role="alert" className="p-4 rounded-xl bg-red-50 text-red-800 border border-red-200 text-sm outline-none"><p>{errorMessage()}</p>{errorCode !== "validation" && <a href={`mailto:${siteConfig.email}`} className="mt-2 inline-flex min-h-11 items-center font-semibold underline underline-offset-4">{r("emailInstead")}</a>}</div>}
              <button type="submit" disabled={status === "sending" || !availability?.available} className="w-full py-3.5 bg-[var(--color-primary)] text-white rounded-full font-semibold flex items-center justify-center gap-3 disabled:opacity-70 disabled:cursor-not-allowed hover:bg-[var(--color-primary-hover)] transition-colors">{status === "sending" ? <><Spinner size={18} />{t("sending")}</> : t("send")}</button>
              </fieldset>
            </form>
            </>}
          </div>

          <aside className="min-w-0 lg:pt-4 [&_button]:min-h-[44px] [&_button]:min-w-[44px] [&_button]:shrink-0 [&_dd_a]:inline-flex [&_dd_a]:min-h-[44px] [&_dd_a]:items-center [&_dd_a]:min-w-0">
            <h2 className="text-2xl font-[family-name:var(--font-heading)] font-medium text-[var(--color-dark)] mb-6">{r("directContact")}</h2>
            <p className="text-[var(--color-gray)] leading-relaxed mb-7">{t("faqA2")}</p>
            <dl className="space-y-6 mb-8">
              <div><dt className="text-sm font-semibold text-[var(--color-dark)] mb-2">{t("generalEmail")}</dt><dd className="flex items-center gap-2"><a href={`mailto:${siteConfig.email}`} className="text-[var(--color-primary)] underline underline-offset-4 break-all">{siteConfig.email}</a><CopyButton value={siteConfig.email} /></dd></div>
              <div><dt className="text-sm font-semibold text-[var(--color-dark)] mb-2">{t("phoneLabel")}</dt><dd className="flex items-center gap-2"><a href={`tel:${siteConfig.phone}`} className="text-[var(--color-primary)] underline underline-offset-4">{siteConfig.phone}</a><CopyButton value={siteConfig.phone} /></dd></div>
              <div><dt className="text-sm font-semibold text-[var(--color-dark)] mb-2">{t("address")}</dt><dd className="flex items-start gap-2"><p className="text-[var(--color-gray)] leading-relaxed">{r("address")}</p><CopyButton value={r("address")} /></dd></div>
            </dl>
            <p className="text-sm font-semibold text-[var(--color-dark)] mb-3">{r("social")}</p>
            <div className="flex flex-wrap gap-3">{socialLinks.map(({ icon: Icon, href, label }) => <a key={href} href={href} target="_blank" rel="noopener noreferrer" aria-label={label} className="w-11 h-11 rounded-full border border-[var(--color-border)] flex items-center justify-center text-[var(--color-primary)] hover:bg-[var(--color-light)] transition-colors"><Icon size={18} aria-hidden="true" /></a>)}</div>
            <figure className="mt-8"><PhotoFrame className="overflow-hidden rounded-2xl"><Image src={dawahMedia.general[4].src} alt={media(dawahMedia.general[4].altKey)} width={dawahMedia.general[4].width} height={dawahMedia.general[4].height} sizes="(max-width: 1023px) 90vw, 420px" className="photo-image w-full aspect-[4/5] object-cover rounded-2xl" style={{ objectPosition: dawahMedia.general[4].objectPosition }} /></PhotoFrame><figcaption className="text-sm text-[var(--color-gray)] mt-3">{media(dawahMedia.general[4].captionKey)}</figcaption></figure>
          </aside>
        </div>
      </section>

      <section className="bg-[var(--color-light)] px-4 sm:px-6 py-14">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-3xl font-[family-name:var(--font-heading)] font-medium text-[var(--color-dark)] mb-7">{t("faqTitle")}</h2>
          <div className="divide-y divide-[var(--color-border)] border-y border-[var(--color-border)]">
            {[1, 2, 3, 4, 5].map((item) => <details key={item} className="group py-5"><summary className="min-h-[44px] cursor-pointer font-semibold text-[var(--color-dark)] list-none flex items-center justify-between gap-4"><span>{t(`faqQ${item}`)}</span><span aria-hidden="true" className="text-[var(--color-primary)] group-open:rotate-45 transition-transform text-xl">+</span></summary><p className="text-[var(--color-gray)] leading-relaxed mt-3">{t(`faqA${item}`)}</p></details>)}
          </div>
        </div>
      </section>
    </>
  );
}
