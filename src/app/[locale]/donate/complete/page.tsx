import { generatePageMetadata } from "@/lib/metadata";
import DonateCompleteClient from "./client";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  return generatePageMetadata({
    path: "/donate/complete",
    locale,
    noindex: true,
  });
}

export default function Page() {
  return <DonateCompleteClient />;
}
