import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";

export default function robots(): MetadataRoute.Robots {
  // Apply the same crawl policy to named bots and the default group.
  // Allowing a crawler does not guarantee indexing or citations.
  const aiBots = [
    "GPTBot",            // OpenAI model improvement
    "ChatGPT-User",      // ChatGPT direct browsing
    "OAI-SearchBot",     // OpenAI search index
    "PerplexityBot",     // Perplexity
    "Perplexity-User",
    "ClaudeBot",         // Anthropic Claude
    "anthropic-ai",
    "Google-Extended",   // Separate from Google Search crawling
    "Bingbot",           // Microsoft Copilot
    "Applebot-Extended", // Apple Intelligence
  ];

  // Paths are locale-prefixed at runtime (/en/donate/success, /no/donate/...),
  // so a bare "/donate/success" never matches. Use a wildcard segment to
  // cover every locale. Googlebot + Bingbot honour "*" in robots paths.
  const sharedDisallow = [
    "/api/",
    "/*/donate/complete",
    "/*/donate/success",
  ];

  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        // Keep the project's transactional crawl exclusions. Their metadata
        // also contains noindex, which a blocked crawler cannot inspect.
        disallow: sharedDisallow,
      },
      ...aiBots.map((userAgent) => ({
        userAgent,
        allow: "/",
        disallow: sharedDisallow,
      })),
    ],
    sitemap: `${siteConfig.url}/sitemap.xml`,
    host: siteConfig.url,
  };
}
