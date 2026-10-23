import Link from "next/link";
import { SiteHeader } from "@/components/layout/site-header";
import { Container } from "@/components/ui/container";

export default function NotFound() {
  return (
    <>
      <title>Page not found | ScrapMart</title>
      <SiteHeader />
      <main className="public-content-page min-h-screen">
        <Container>
          <section className="detail-state-panel" aria-labelledby="not-found-title">
            <h1 id="not-found-title" className="detail-title">Page not found.</h1>
            <p className="mt-4 leading-6 text-muted">The page may have moved, or the address may be incorrect.</p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link href="/marketplace" className="detail-action detail-action-primary">Browse Marketplace</Link>
              <Link href="/" className="detail-action detail-action-secondary">Home</Link>
            </div>
          </section>
        </Container>
      </main>
    </>
  );
}
