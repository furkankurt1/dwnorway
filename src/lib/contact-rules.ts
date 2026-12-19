/**
 * Contact form rules, shared by the browser form and the API route so the two
 * can never disagree. Pure functions only: safe to import on client and server.
 */

export const CONTACT_LIMITS = { name: 80, email: 100, country: 50, phone: 20, message: 1500, language: 50, address: 300, city: 80 } as const;
export const CONTACT_MIN = { name: 2, message: 10, address: 10 } as const;
export const PHONE_DIGITS = { min: 6, max: 15 } as const;
export const MAX_LINKS = 3;

export type ContactField = keyof typeof CONTACT_LIMITS;
export type ContactReason = "required" | "too_short" | "too_long" | "invalid" | "too_many_links";
export type ContactIssues = Partial<Record<ContactField, ContactReason>>;

const NAME_RE = /^[\p{L}\p{M}][\p{L}\p{M} .'’-]*$/u;
const PLACE_RE = /^[\p{L}\p{M}][\p{L}\p{M} .,'’()/-]*$/u;
const LANGUAGE_RE = /^[\p{L}\p{M}][\p{L}\p{M} ,/&+'’()-]*$/u;
const LOCAL_PART_RE = /^[A-Za-z0-9!#$%&'*+/=?^_`{|}~-]+(\.[A-Za-z0-9!#$%&'*+/=?^_`{|}~-]+)*$/;
const DOMAIN_LABEL_RE = /^(?!-)[a-z0-9-]{1,63}(?<!-)$/;
const LINK_RE = /https?:\/\/|www\./gi;

/**
 * Returns the address mail providers will accept, or null. The local part must
 * be plain ASCII (dot-atom, ≤ 64 chars); an internationalised domain such as
 * blåbær.no is converted to punycode, which every provider accepts.
 */
export function normalizeEmail(email: string): string | null {
  if (email.length > CONTACT_LIMITS.email || /\s/.test(email)) return null;
  const at = email.lastIndexOf("@");
  if (at < 1 || at === email.length - 1) return null;
  const local = email.slice(0, at), domain = email.slice(at + 1);
  if (local.length > 64 || !LOCAL_PART_RE.test(local)) return null;
  let ascii: string;
  try { ascii = new URL(`http://${domain}`).hostname; } catch { return null; }
  if (ascii !== domain.toLowerCase() && !ascii.includes("xn--")) return null;
  const labels = ascii.split(".");
  if (labels.length < 2 || !labels.every((label) => DOMAIN_LABEL_RE.test(label))) return null;
  if (!/^(?:[a-z]{2,63}|xn--[a-z0-9-]{2,59})$/.test(labels[labels.length - 1])) return null;
  return `${local}@${ascii}`;
}

/** Validates trimmed values; returns one reason per invalid field (empty object when valid). */
export function validateContact(values: Partial<Record<ContactField, string>>, topic: string): ContactIssues {
  const issues: ContactIssues = {};
  const value = (field: ContactField) => (values[field] ?? "").trim();
  const length = (field: ContactField) => Array.from(value(field)).length;
  const required: ContactField[] = ["name", "email", "message", ...(topic === "quran" ? (["language", "address"] as const) : [])];

  for (const field of Object.keys(CONTACT_LIMITS) as ContactField[]) {
    if (!value(field)) { if (required.includes(field)) issues[field] = "required"; continue; }
    if (length(field) > CONTACT_LIMITS[field]) { issues[field] = "too_long"; continue; }
    const min = CONTACT_MIN[field as keyof typeof CONTACT_MIN];
    if (min && length(field) < min) { issues[field] = "too_short"; continue; }
    switch (field) {
      case "name": if (!NAME_RE.test(value(field))) issues[field] = "invalid"; break;
      case "email": if (!normalizeEmail(value(field))) issues[field] = "invalid"; break;
      case "phone": {
        const digits = value(field).replace(/\D/g, "").length;
        if (!/^\+?[0-9 ()-]+$/.test(value(field)) || digits < PHONE_DIGITS.min || digits > PHONE_DIGITS.max) issues[field] = "invalid";
        break;
      }
      case "country": case "city": if (!PLACE_RE.test(value(field))) issues[field] = "invalid"; break;
      case "language": if (!LANGUAGE_RE.test(value(field))) issues[field] = "invalid"; break;
      case "message": if ((value(field).match(LINK_RE) ?? []).length > MAX_LINKS) issues[field] = "too_many_links"; break;
    }
  }
  return issues;
}
