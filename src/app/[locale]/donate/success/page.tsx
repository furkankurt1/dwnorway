import { cookies } from "next/headers";
import { generatePageMetadata } from "@/lib/metadata";
import { DONATION_CONFIRMATION_COOKIE, verifyDonationConfirmation } from "@/lib/donation-confirmation";
import DonateSuccessClient from "./client";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  return generatePageMetadata({
    path: "/donate/success",
    locale,
    noindex: true,
  });
}

export default async function Page() {
  const cookieStore = await cookies();
  const confirmed = await verifyDonationConfirmation(cookieStore.get(DONATION_CONFIRMATION_COOKIE)?.value, process.env.VIPPS_CLIENT_SECRET);
  return <DonateSuccessClient confirmed={confirmed} />;
}
