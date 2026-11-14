import type { Metadata } from "next";
import { SiteHeader } from "@/components/layout/site-header";
import { Container } from "@/components/ui/container";

export const metadata: Metadata = { title: "Referral | ScrapMart" };

export default function ReferralPage() {
  return (
    <>
      <SiteHeader />
      <main className="py-10 sm:py-14">
        <Container size="narrow">
          <section className="space-y-4 rounded-2xl border border-border bg-surface p-5 sm:p-8">
            <h1 className="text-3xl font-bold text-primary sm:text-page-title">Referral</h1>
            <p>Referral codes are currently unavailable.</p>
          </section>
        </Container>
      </main>
    </>
  );
}
