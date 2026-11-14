import Link from "next/link";
import { Container } from "@/components/ui/container";
import { footerGroups } from "@/lib/footer-links";
import { ScrapMartBrand } from "./public-navigation";

const socials = [
  { name: "Instagram", path: "M7 2h10a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5Zm0 2a3 3 0 0 0-3 3v10a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3V7a3 3 0 0 0-3-3Zm5 3a5 5 0 1 1 0 10 5 5 0 0 1 0-10Zm0 2a3 3 0 1 0 0 6 3 3 0 0 0 0-6Zm5.5-3a1 1 0 1 1 0 2 1 1 0 0 1 0-2Z" },
  { name: "X", path: "M17.3 2H21l-8 9.1L22.4 22H15l-5.8-6.8L3.3 22H0l7.7-8.9L0 2h7.5l5.2 6.1L17.3 2ZM16 20h2L6.4 4H4.2L16 20Z" },
  { name: "Facebook", path: "M14 22v-9h3l.5-4H14V7c0-1 .3-2 2-2h2V2h-3c-4 0-5 2-5 5v2H7v4h3v9h4Z" },
  { name: "LinkedIn", path: "M3 8h4v13H3zm2-6a2 2 0 1 1 0 4 2 2 0 0 1 0-4Zm5 6h4v2c.7-1.4 2-2.2 3.5-2.2 3.5 0 4.5 2.1 4.5 5.2v8h-4v-7c0-1.5-.3-2.5-1.7-2.5-1.5 0-2.3 1-2.3 2.5v7h-4Z" },
];

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <Container size="wide" className="py-10">
        <div className="grid gap-8 md:grid-cols-[minmax(11rem,1fr)_3fr]">
          <div>
            <ScrapMartBrand className="bg-white/10 px-2 text-white [&>span:last-child>span:first-child]:text-[#bbdec9] focus-visible:outline-white" />
            <p className="mt-3 max-w-xs text-sm text-[#e0f2e8]">
              Find a new purpose for scrap, reusable and recyclable materials.
            </p>
          </div>
          <nav aria-label="Footer" className="grid grid-cols-2 gap-6 sm:grid-cols-3">
            {footerGroups.map(({ label, links }) => (
              <div key={label}>
                <h2 className="font-semibold text-[#bbdec9]">{label}</h2>
                <ul className="mt-2">
                  {links.map(({ slug, title }) => (
                    <li key={slug}>
                      <Link href={`/info/${slug}`} className="inline-flex min-h-10 items-center rounded px-1 text-sm hover:underline focus-visible:outline-2 focus-visible:outline-white">
                        {title}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>
        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-white/25 pt-5">
          <p className="text-sm text-[#e0f2e8]">© {new Date().getUTCFullYear()} ScrapMart</p>
          <div>
            <ul aria-label="Social platforms" className="flex flex-wrap gap-2">
              {socials.map(({ name, path }) => (
                <li key={name} className="site-footer-social-icon grid size-9 place-items-center rounded-full border border-white/30">
                  <span className="sr-only">{name}</span>
                  <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor" className="size-4">
                    <path d={path} />
                  </svg>
                </li>
              ))}
            </ul>
            <p className="mt-2 text-xs text-[#e0f2e8]">Official social links are currently unavailable.</p>
          </div>
        </div>
      </Container>
    </footer>
  );
}
