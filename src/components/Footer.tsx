"use client";
import { useTranslations } from "next-intl";
import Image from "next/image";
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
  return <footer className="band-night lattice lattice-soft overflow-hidden">
    <div className="site-container grid grid-cols-2 gap-x-8 gap-y-10 pb-12 pt-16 lg:grid-cols-[1.6fr_1fr_1fr_1fr] lg:pb-16 lg:pt-20">
      <div className="col-span-2 lg:col-span-1 lg:pr-10">
        <Link href="/" className="inline-flex items-center gap-4 font-[family-name:var(--font-heading)] text-[2rem] font-normal leading-none tracking-[-0.02em] text-white">
          {/* The emblem's black outline needs a light ground on the night band. */}
          <span className="flex h-16 w-14 shrink-0 items-center justify-center rounded-2xl bg-[var(--color-surface)]"><Image src="/images/brand/dawah-norway-emblem.png" width={211} height={293} sizes="34px" alt="" aria-hidden="true" className="h-12 w-auto" /></span>
          {r("brand")}
        </Link>
        <p className="mt-4 max-w-sm leading-relaxed text-white/75">{r("footerIntro")}</p>
        <address className="mt-6 grid gap-0.5 text-[0.9375rem] not-italic text-white/75">
          <a href={`mailto:${siteConfig.email}`} className="footer-link w-fit">{siteConfig.email}</a>
          <a href={`tel:${siteConfig.phone.replace(/\s/g, "")}`} className="footer-link w-fit">{siteConfig.phone}</a>
          <span className="py-2">{r("address")}</span>
        </address>
        <div className="mt-5 flex gap-2">{socials.map(({icon: Icon, href, label}) => <a key={label} href={href} target="_blank" rel="noopener noreferrer" aria-label={label} className="flex h-11 w-11 items-center justify-center rounded-full border border-white/20 text-white/85 transition-colors duration-150 hover:border-[var(--color-gold)] hover:text-[var(--color-gold)]"><Icon size={16} aria-hidden="true" /></a>)}</div>
      </div>
      {groups.map(group => <nav key={group.label} aria-label={group.label}><h2 className="mb-3 font-[family-name:var(--font-body)] text-[0.875rem] font-semibold tracking-normal text-[var(--color-gold)]">{group.label}</h2><ul>{group.links.map(([href,key]) => <li key={href}><Link href={href} className="footer-link text-[0.9375rem]">{nav(key)}</Link></li>)}</ul></nav>)}
    </div>
    <div className="border-t border-white/10"><div className="site-container flex flex-col gap-3 py-6 text-sm text-white/65 md:flex-row md:items-center md:justify-between">
      <div className="flex flex-wrap items-center gap-x-4"><p>{r("copyright", {year: new Date().getFullYear()})}</p><a className="footer-link min-h-0 py-1" href="https://virksomhet.brreg.no/nb/oppslag/enheter/931087509" target="_blank" rel="noopener noreferrer">{t("orgNumber")}: {siteConfig.orgNumber}</a></div>
      <nav aria-label={t("legal")} className="flex flex-wrap gap-x-5 gap-y-1">{[["/privacy-policy","privacyPolicy"],["/terms","terms"],["/donation-agreement","donationAgreement"]].map(([href,key])=><Link href={href} key={href} className="footer-link min-h-0 py-1">{t(key)}</Link>)}</nav>
    </div></div>
  </footer>;
}
