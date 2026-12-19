import { Resend } from "resend";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { contactRateLimit, createContactHandler } from "@/lib/contact";
import en from "../../../../messages/en.json";
import no from "../../../../messages/no.json";

export async function GET() {
  const captchaRequired = process.env.NODE_ENV === "production" || Boolean(process.env.TURNSTILE_SECRET_KEY || process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY);
  const available = Boolean(process.env.RESEND_API_KEY) && (!captchaRequired || Boolean(process.env.TURNSTILE_SECRET_KEY && process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY));
  return Response.json({ available, captchaRequired }, { headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: Request) {
  let kv: KVNamespace | undefined;
  try { kv = (getCloudflareContext().env as unknown as { CONTACT_RATE_LIMIT?: KVNamespace }).CONTACT_RATE_LIMIT; } catch { kv = undefined; }
  const apiKey = process.env.RESEND_API_KEY;
  const secret = process.env.TURNSTILE_SECRET_KEY;
  const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
  const handler = createContactHandler({
    configured: Boolean(apiKey),
    turnstileRequired: process.env.NODE_ENV === "production" || Boolean(secret || siteKey),
    turnstileConfigured: Boolean(secret && siteKey),
    checkRateLimit: (ip) => contactRateLimit(kv, ip),
    verifyTurnstile: async (token, ip, signal) => {
      const response = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
        method: "POST", signal,
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({ secret: secret!, response: token, ...(ip !== "unknown" ? { remoteip: ip } : {}) }),
      });
      if (!response.ok) return { success: false };
      return response.json();
    },
    sendEmail: (mail, options) => {
      // Resend forwards its options to fetch, including the abort signal.
      return new Resend(apiKey).emails.send(mail, options);
    },
    copy: (locale) => {
      const messages = locale === "no" ? no : en;
      const contact = messages.contact;
      const flow = messages.refreshFlows.contact;
      return { subject: contact.formTitle, name: contact.name, email: contact.email, country: contact.country, phone: contact.phoneLabel, message: contact.message, language: flow.language, address: flow.deliveryAddress, city: flow.city, topic: flow.topic, topics: flow.topics };
    },
    log: (code, detail) => console.error(detail ? `${code}: ${detail}` : code),
  });
  return handler(request);
}
