import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/layout/site-header";
import { Container } from "@/components/ui/container";
import { footerLinks } from "@/lib/footer-links";

type Slug = (typeof footerLinks)[number]["slug"];
type Article = {
  sections: { heading: string; text: string }[];
  draft?: boolean;
  related?: { href: string; label: string }[];
};

const articles: Record<Slug, Article> = {
  "buyer-guidelines": {
    sections: [
      { heading: "Check the listing", text: "Review the material type, condition, quantity, price and location. Ask the seller to clarify the unit of sale and confirm that the material is still available." },
      { heading: "Confirm the handover details", text: "Agree on the material specifications, timing and collection or delivery arrangements. Keep a record of what you agree and inspect the material against the listing description." },
    ],
    related: [{ href: "/marketplace", label: "Browse the marketplace" }, { href: "/info/buyer-faq", label: "Read the Buyer FAQ" }],
  },
  "seller-guidelines": {
    sections: [
      { heading: "Describe the material accurately", text: "Use current photos and list the condition, defects, quantity, unit, asking price and pickup location. Offer only material you have permission to sell." },
      { heading: "Keep your listing current", text: "Update the quantity when stock changes. Confirm collection details and tell the buyer about any handling requirements before handover." },
    ],
    related: [{ href: "/info/prohibited-items", label: "Review Prohibited Items" }, { href: "/info/seller-faq", label: "Read the Seller FAQ" }],
  },
  "buyer-faq": {
    sections: [
      { heading: "How do I find a specific material?", text: "Search the Marketplace or browse Categories. Open a listing to review its photos, condition, price and quantity." },
      { heading: "How do I ask about a listing?", text: "Use the contact option on the listing to see the enquiry flow. The current prototype does not deliver enquiry messages." },
    ],
    related: [{ href: "/categories", label: "Browse categories" }, { href: "/info/buyer-guidelines", label: "Read the Buyer Guidelines" }],
  },
  "seller-faq": {
    sections: [
      { heading: "What should I prepare before creating a listing?", text: "Gather photos, a clear material description, the available quantity, your asking price and collection details." },
      { heading: "Can I prepare a listing before publishing?", text: "The vendor workspace lets you save a draft in your current browser. Use the same browser to return to that draft." },
    ],
    related: [{ href: "/onboarding", label: "Get started" }, { href: "/info/seller-guidelines", label: "Read the Seller Guidelines" }],
  },
  "help-centre": {
    sections: [
      { heading: "Buying or selling", text: "Use the Buyer FAQ for help finding materials and checking listings. Use the Seller FAQ for help preparing a listing." },
      { heading: "Account access", text: "Use the password reset page if you have trouble signing in." },
    ],
    related: [{ href: "/info/buyer-faq", label: "Buyer FAQ" }, { href: "/info/seller-faq", label: "Seller FAQ" }, { href: "/forgot-password", label: "Reset your password" }, { href: "/info/contact-us", label: "Contact Us" }],
  },
  "contact-us": {
    sections: [
      { heading: "ScrapMart support", text: "A verified support contact is currently unavailable. For account and marketplace guidance, visit the Help Centre." },
    ],
    related: [{ href: "/info/help-centre", label: "Visit the Help Centre" }],
  },
  "prohibited-items": {
    sections: [
      { heading: "Items to keep off the marketplace", text: "Do not list stolen goods, weapons, ammunition, explosives, radioactive material, medical waste or other material you cannot lawfully sell." },
      { heading: "Materials that require specialist handling", text: "Keep suspected asbestos, unidentified chemicals and contaminated containers out of general scrap listings. Ask a qualified waste handler about safe disposal." },
    ],
    related: [{ href: "/info/seller-guidelines", label: "Read the Seller Guidelines" }],
  },
  "terms-of-service": {
    draft: true,
    sections: [
      { heading: "Marketplace use", text: "Proposed terms require users to provide accurate information, offer only materials they are authorised to sell and follow the prohibited items rules." },
      { heading: "Transactions and disputes", text: "The final terms should explain each party’s responsibilities, any payment and refund rules, and how users can raise disputes." },
    ],
  },
  "privacy-policy": {
    draft: true,
    sections: [
      { heading: "Browser storage", text: "The prototype stores vendor listing drafts in the browser. The final policy should describe what account, identity and transaction data the live service collects and why." },
      { heading: "Retention and privacy requests", text: "The final policy should identify the operator, explain who can access data and how long it is kept, and provide a verified contact for privacy requests." },
    ],
  },
};

function getPage(slug: string) {
  const link = footerLinks.find((item) => item.slug === slug);
  if (!link) notFound();
  return { title: link.title, article: articles[link.slug] };
}

export const dynamicParams = false;

export function generateStaticParams() {
  return footerLinks.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/info/[slug]">): Promise<Metadata> {
  const { title, article } = getPage((await params).slug);
  return {
    title: `${title}${article.draft ? " (Draft)" : ""} | ScrapMart`,
    robots: article.draft ? { index: false } : undefined,
  };
}

export default async function InfoPage({ params }: PageProps<"/info/[slug]">) {
  const { title, article } = getPage((await params).slug);
  return (
    <>
      <SiteHeader />
      <main className="py-10 sm:py-14">
        <Container size="narrow">
          <article className="space-y-6 rounded-2xl border border-border bg-surface p-5 sm:p-8">
            <h1 className="text-3xl font-bold text-primary sm:text-page-title">{title}</h1>
            {article.draft && (
              <p className="rounded-lg bg-amber-50 p-3 text-sm font-semibold text-amber-900">
                Draft for legal review before publication.
              </p>
            )}
            {article.sections.map(({ heading, text }) => (
              <section key={heading}>
                <h2 className="text-lg font-semibold">{heading}</h2>
                <p className="mt-2 leading-relaxed">{text}</p>
              </section>
            ))}
            {article.related && (
              <ul className="flex flex-wrap gap-x-5 gap-y-2 border-t border-border pt-4">
                {article.related.map(({ href, label }) => (
                  <li key={href}>
                    <Link href={href} className="inline-flex min-h-10 items-center rounded text-sm font-medium text-primary underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-primary">
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </article>
        </Container>
      </main>
    </>
  );
}
