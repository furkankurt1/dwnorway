"use client";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { siteConfig } from "@/config/site";
import { FaFacebookF, FaInstagram, FaYoutube, FaTiktok } from "react-icons/fa";
const socials = [
  { icon: FaFacebookF, href: siteConfig.social.facebook, label: "Facebook" },
  { icon: FaInstagram, href: siteConfig.social.instagram, label: "Instagram" },
  { icon: FaYoutube, href: siteConfig.social.youtube, label: "YouTube" },
  { icon: FaTiktok, href: siteConfig.social.tiktok, label: "TikTok" },
];
export default function Footer() {
  const t = useTranslations("footer"), nav = useTranslations("nav"), r = useTranslations("refresh");
  const groups = [
    { label: nav("learnIslam"), links: [["/what-is-islam", "whatIsIslam"], ["/why-islam", "whyIslam"], ["/who-is-muhammad", "whoIsMuhammad"], ["/five-pillars", "fivePillars"]] },
    { label: r("footerSupport"), links: [["/free-quran", "freeQuran"], ["/new-muslims", "newMuslims"], ["/new-muslims#norway-resources", "norwayResources"], ["/contact-us", "contactUs"], ["/donate", "donate"]] },
    { label: nav("aboutUs"), links: [["/about-us", "aboutUs"], ["/about-us/our-team", "ourTeam"], ["/gallery", "gallery"], ["/support-dawah", "supportDawah"]] },
  ];
  return <footer className="bg-[var(--color-primary)] text-white">
    <div className="site-container grid grid-cols-2 gap-8 py-12 lg:grid-cols-[1.5fr_1fr_1fr_1fr] lg:py-16">
      <div className="col-span-2 lg:col-span-1">
        <Link href="/" className="text-2xl font-semibold tracking-tight">{r("brand")}</Link>
        <p className="mt-3 max-w-xs leading-relaxed text-[#e0e9e3]">{r("footerIntro")}</p>
        <address className="mt-5 text-sm not-italic leading-7 text-[#e0e9e3]">
          <a href={`mailto:${siteConfig.email}`} className="footer-link">{siteConfig.email}</a><br />
          <a href={`tel:${siteConfig.phone.replace(/\s/g, "")}`} className="footer-link">{siteConfig.phone}</a><br />
          <span>{r("address")}</span>
        </address>
        <div className="mt-4 flex gap-2">{socials.map(({icon: Icon, href, label}) => <a key={label} href={href} target="_blank" rel="noopener noreferrer" aria-label={label} className="flex h-11 w-11 items-center justify-center rounded-full border border-white/25 text-white hover:bg-white/10"><Icon size={16} aria-hidden="true" /></a>)}</div>
      </div>
      {groups.map(group => <nav key={group.label} aria-label={group.label}><h2 className="mb-4 text-base font-semibold text-[#e4c794]">{group.label}</h2><ul className="space-y-1">{group.links.map(([href,key]) => <li key={href}><Link href={href} className="footer-link text-sm">{nav(key)}</Link></li>)}</ul></nav>)}
    </div>
    <div className="border-t border-white/15"><div className="site-container flex flex-col gap-4 py-6 text-sm text-[#e0e9e3] md:flex-row md:items-center md:justify-between">
      <div><p>{r("copyright", {year: new Date().getFullYear()})}</p><a className="footer-link" href="https://virksomhet.brreg.no/nb/oppslag/enheter/931087509" target="_blank" rel="noopener noreferrer">{t("orgNumber")}: {siteConfig.orgNumber}</a></div>
      <nav aria-label={t("legal")} className="flex flex-wrap gap-x-5 gap-y-1">{[["/privacy-policy","privacyPolicy"],["/terms","terms"],["/donation-agreement","donationAgreement"]].map(([href,key])=><Link href={href} key={href} className="footer-link">{t(key)}</Link>)}</nav>
    </div></div>
  </footer>;
}
