import { NextRequest, NextResponse } from "next/server";
import { VIPPS_BASE_URL, getVippsToken, vippsApiHeaders, vippsConfigured } from "@/lib/vipps";
import { finalizeVippsPayment, verifyVippsReference } from "@/lib/vipps-once";
import { createDonationConfirmation, DONATION_CONFIRMATION_COOKIE, DONATION_CONFIRMATION_TTL } from "@/lib/donation-confirmation";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const reference = searchParams.get("reference");
  const locale = searchParams.get("locale") === "no" ? "no" : "en";
  const siteUrl = new URL(process.env.NODE_ENV === "production" ? process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.dawahnorway.com" : req.url).origin;

  const unconfirmed = () => {
    const response = NextResponse.redirect(`${siteUrl}/${locale}/donate/complete`);
    response.cookies.set(DONATION_CONFIRMATION_COOKIE, "", { path: "/", maxAge: 0 });
    return response;
  };
  if (!reference || !vippsConfigured() || verifyVippsReference(reference, process.env.VIPPS_CLIENT_SECRET!) === null) return unconfirmed();

  try {
    const outcome = await finalizeVippsPayment(reference, {
      secret: process.env.VIPPS_CLIENT_SECRET!,
      baseUrl: VIPPS_BASE_URL,
      fetch,
      getHeaders: async (signal) => vippsApiHeaders(await getVippsToken(signal)),
    });
    if (outcome === "captured") {
      const response = NextResponse.redirect(`${siteUrl}/${locale}/donate/success`);
      response.cookies.set(DONATION_CONFIRMATION_COOKIE, await createDonationConfirmation(process.env.VIPPS_CLIENT_SECRET!), {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: DONATION_CONFIRMATION_TTL,
        path: "/",
      });
      return response;
    }
    if (outcome === "retry") console.error("vipps_callback_pending_retry");
    return unconfirmed();
  } catch {
    console.error("vipps_callback_unavailable");
    return unconfirmed();
  }
}
