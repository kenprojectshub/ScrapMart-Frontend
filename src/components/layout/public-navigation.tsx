"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { footerLinks } from "@/lib/footer-links";

const navigationLinks = [
  { label: "Home", href: "/", path: "M3 10 12 3l9 7M5 9v12h14V9M9 21v-7h6v7" },
  { label: "Marketplace", href: "/marketplace", path: "M3 10h18l-2-6H5l-2 6ZM5 10v11h14V10M9 21v-7h6v7M3 10c0 3 4 3 4 0 0 3 5 3 5 0 0 3 5 3 5 0 0 3 4 3 4 0" },
  { label: "Categories", href: "/categories", path: "M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z" },
  { label: "How it works", href: "/how-it-works", path: "M12 16v-4M12 8h.01M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0Z" },
  { label: "Referral", href: "/referral", path: "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2m7-10a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm10-3v8m-4-4h8" },
];

// Presentation scope only; this does not establish account access or permissions.
export function isPublicSiteRoute(pathname: string): boolean {
  return ["/", "/marketplace", "/categories", "/how-it-works", "/referral"].includes(pathname)
    || footerLinks.some(({ slug }) => pathname === `/info/${slug}`)
    || /^\/(listings|vendors)\/[^/]+\/?$/.test(pathname);
}

export function ScrapMartBrand({ className = "" }: { className?: string }) {
  return (
    <Link href="/" className={`inline-flex min-h-11 items-center gap-2 rounded-lg text-xl font-bold tracking-tight text-[#15221b] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#087b40] ${className}`}>
      <span aria-hidden="true" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#087b40] text-white">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className="h-5 w-5"><path d={navigationLinks[1].path} /></svg>
      </span>
      <span>Scrap<span className="text-[#087b40]">Mart</span><span className="brand-tagline">Buy. Sell. Recycle. Sustain.</span></span>
    </Link>
  );
}

export function PublicNavigation({ onNavigate, label = "Public navigation" }: {
  onNavigate?(): void;
  label?: string;
}) {
  const pathname = usePathname();
  return (
    <nav aria-label={label} className="space-y-2">
      {navigationLinks.map((item) => {
        const exact = pathname === item.href;
        const active = exact || (item.href === "/marketplace" && /^\/(listings|vendors)\//.test(pathname));
        return (
          <Link key={item.href} href={item.href} onClick={onNavigate} aria-current={exact ? "page" : undefined}
            className={`public-nav-item relative flex min-h-12 items-center gap-3 rounded-xl border px-4 py-3 text-sm font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#087b40] ${active ? "border-[#cee6d7] bg-[#e8f6ee] text-[#064d31] shadow-sm" : "border-transparent text-[#4c6256] hover:border-[#dce4df] hover:bg-[#edf5ef] hover:text-[#064d31]"}`}>
            {active && <span aria-hidden="true" className="absolute inset-y-3 left-0 w-1 rounded-full bg-[#087b40]" />}
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5 shrink-0"><path d={item.path} /></svg>
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
