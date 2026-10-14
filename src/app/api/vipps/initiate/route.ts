import { NextRequest, NextResponse } from "next/server";
import { isValidDonationAmount } from "@/lib/donation-amount";
import { createVippsReference, vippsOperationKey, isVippsRedirectUrl } from "@/lib/vipps-once";
import { DONATION_CONFIRMATION_COOKIE } from "@/lib/donation-confirmation";
import enMessages from "../../../../../messages/en.json";
import noMessages from "../../../../../messages/no.json";
import {
  VIPPS_BASE_URL,
  vippsConfigured,
  getVippsToken,
  vippsApiHeaders,
} from "@/lib/vipps";

export async function POST(req: NextRequest) {
  try {
    if (!vippsConfigured() || (process.env.NODE_ENV === "production" && !process.env.VIPPS_WEBHOOK_SECRET)) {
      return NextResponse.json(
        { error: "Vipps not configured" },
        { status: 503 }
      );
    }

    const { amount, locale = "en" } = (await req.json()) as {
      amount?: number;
      locale?: string;
    };

    if (!isValidDonationAmount(amount) || (locale !== "en" && locale !== "no")) {
      return NextResponse.json({ error: "Invalid amount" }, { status: 400 });
    }

    const signal = AbortSignal.timeout(15000);
    const token = await getVippsToken(signal);
    const reference = createVippsReference(amount, process.env.VIPPS_CLIENT_SECRET!);
    const siteUrl = new URL(process.env.NODE_ENV === "production" ? process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.dawahnorway.com" : req.url).origin;

    const body = {
      amount: { currency: "NOK", value: amount * 100 },
      paymentMethod: { type: "WALLET" },
      reference,
      returnUrl: `${siteUrl}/api/vipps/callback?reference=${reference}&locale=${locale}`,
      userFlow: "WEB_REDIRECT",
      paymentDescription: (locale === "no" ? noMessages : enMessages).donate.vippsPaymentDescription,
    };

    const res = await fetch(`${VIPPS_BASE_URL}/epayment/v1/payments`, {
      method: "POST",
      headers: { ...vippsApiHeaders(token), "Idempotency-Key": vippsOperationKey(reference, "create") },
      body: JSON.stringify(body),
      signal,
    });

    if (!res.ok) {
      console.error("vipps_initiate_failed", { status: res.status });
      return NextResponse.json(
        { error: "Payment initiation failed" },
        { status: 502 }
      );
    }

    const data = (await res.json()) as { redirectUrl?: string };
    if (!isVippsRedirectUrl(data.redirectUrl, VIPPS_BASE_URL)) throw new Error("Unexpected redirect URL");
    const response = NextResponse.json({ redirectUrl: data.redirectUrl }, { headers: { "Cache-Control": "no-store" } });
    response.cookies.set(DONATION_CONFIRMATION_COOKIE, "", { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", maxAge: 0, path: "/" });
    return response;
  } catch {
    console.error("vipps_initiate_unavailable");
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
