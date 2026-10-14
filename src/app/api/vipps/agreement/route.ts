import { NextRequest, NextResponse } from "next/server";
import { isValidDonationAmount } from "@/lib/donation-amount";
import { isVippsRedirectUrl } from "@/lib/vipps-once";
import {
  VIPPS_BASE_URL,
  vippsConfigured,
  getVippsToken,
  vippsApiHeaders,
} from "@/lib/vipps";

const AGREEMENT_COOKIE = "vipps_agreement_id";

export async function POST(req: NextRequest) {
  try {
    if (!vippsConfigured()) {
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
    const idempotencyKey = crypto.randomUUID();
    const orderId = crypto.randomUUID();
    const siteUrl = new URL(process.env.NODE_ENV === "production" ? process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.dawahnorway.com" : req.url).origin;
    const valueOre = amount * 100;

    const body = {
      pricing: {
        type: "LEGACY",
        amount: valueOre,
        currency: "NOK",
      },
      interval: { unit: "MONTH", count: 1 },
      merchantRedirectUrl: `${siteUrl}/api/vipps/agreement/callback?locale=${locale}`,
      merchantAgreementUrl: `${siteUrl}/${locale}/donation-agreement`,
      productName:
        locale === "no"
          ? "Månedlig donasjon til Dawah Norway"
          : "Monthly donation to Dawah Norway",
      productDescription:
        locale === "no"
          ? "Fast månedlig støtte til dawah- og opplysningsarbeid i Norge."
          : "Recurring monthly support for dawah and educational work in Norway.",
      initialCharge: {
        amount: valueOre,
        currency: "NOK",
        transactionType: "DIRECT_CAPTURE",
        description:
          locale === "no" ? "Første donasjon" : "First donation",
        orderId,
      },
    };

    const res = await fetch(`${VIPPS_BASE_URL}/recurring/v3/agreements`, {
      method: "POST",
      headers: { ...vippsApiHeaders(token), "Idempotency-Key": idempotencyKey },
      body: JSON.stringify(body),
      signal,
    });

    if (!res.ok) {
      console.error("vipps_agreement_failed", { status: res.status });
      return NextResponse.json(
        { error: "Agreement creation failed" },
        { status: 502 }
      );
    }

    const data = (await res.json()) as {
      agreementId?: string;
      vippsConfirmationUrl?: string;
    };

    if (!data.agreementId || !isVippsRedirectUrl(data.vippsConfirmationUrl, VIPPS_BASE_URL)) {
      return NextResponse.json(
        { error: "Unexpected Vipps response" },
        { status: 502 }
      );
    }

    const response = NextResponse.json({ redirectUrl: data.vippsConfirmationUrl });

    // Cookie carries the agreement id back to /api/vipps/agreement/callback so
    // we can verify state without including the id in a public redirect URL.
    response.cookies.set(AGREEMENT_COOKIE, data.agreementId, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 600,
      path: "/",
    });

    return response;
  } catch {
    console.error("vipps_agreement_unavailable");
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
