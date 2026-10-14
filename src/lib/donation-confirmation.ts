export const DONATION_CONFIRMATION_COOKIE = "donation_confirmation";
export const DONATION_CONFIRMATION_TTL = 600;
const PURPOSE = "dawah-norway/donation-confirmation/v1";
const encoder = new TextEncoder();

async function signingKey(secret: string) {
  return crypto.subtle.importKey("raw", encoder.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign", "verify"]);
}

function encode(bytes: Uint8Array): string {
  return btoa(String.fromCharCode(...bytes)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function decode(value: string): Uint8Array<ArrayBuffer> {
  return Uint8Array.from(atob(value.replace(/-/g, "+").replace(/_/g, "/")), (char) => char.charCodeAt(0));
}

/** Issued only after a callback verifies the provider's payment state. */
export async function createDonationConfirmation(secret: string, now = Date.now()): Promise<string> {
  const expiry = String(Math.floor(now / 1000) + DONATION_CONFIRMATION_TTL);
  const signature = await crypto.subtle.sign("HMAC", await signingKey(secret), encoder.encode(`${PURPOSE}.${expiry}`));
  return `${expiry}.${encode(new Uint8Array(signature))}`;
}

export async function verifyDonationConfirmation(token: string | undefined, secret: string | undefined, now = Date.now()): Promise<boolean> {
  if (!token || !secret) return false;
  const [expiry, signature, extra] = token.split(".");
  if (extra !== undefined || !/^\d{10}$/.test(expiry) || !/^[A-Za-z0-9_-]{43}$/.test(signature ?? "")) return false;
  const seconds = Math.floor(now / 1000);
  if (Number(expiry) <= seconds || Number(expiry) > seconds + DONATION_CONFIRMATION_TTL) return false;
  try {
    return await crypto.subtle.verify("HMAC", await signingKey(secret), decode(signature), encoder.encode(`${PURPOSE}.${expiry}`));
  } catch {
    return false;
  }
}
