import { generatePageMetadata } from "@/lib/metadata";
import HomePage from "./client";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  return generatePageMetadata({ path: "/", locale });
}

// Keep videos as accessible links and opt-in players. VideoObject metadata
// requires verified video thumbnails and publication dates; unrelated
// gallery photographs cannot truthfully stand in for those thumbnails.
export default function Page() {
  return <HomePage />;
}
