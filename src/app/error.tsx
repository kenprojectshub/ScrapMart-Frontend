"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { SiteHeader } from "@/components/layout/site-header";
import { Container } from "@/components/ui/container";

export default function AppError({ retry }: {
  error: Error & { digest?: string };
  retry: () => void;
  reset: () => void;
}) {
  const heading = useRef<HTMLHeadingElement>(null);
  const focused = useRef(false);

  useEffect(() => {
    if (!focused.current) {
      heading.current?.focus();
      focused.current = true;
    }
  }, []);

  return (
    <>
      <title>Page recovery | ScrapMart</title>
      <SiteHeader />
      <main className="public-content-page min-h-screen">
        <Container>
          <section className="detail-state-panel" aria-labelledby="page-error-title">
            <h1 id="page-error-title" ref={heading} tabIndex={-1}
              className="detail-title rounded focus:outline-2 focus:outline-offset-4 focus:outline-[#087b40]">
              We couldn’t display this page.
            </h1>
            <p className="mt-4 leading-6 text-muted">Try again, or explore another page on ScrapMart.</p>
            <p className="mt-3 text-sm leading-6 text-muted">Unsaved changes may need to be entered again after recovery.</p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <button type="button" onClick={() => retry()} className="detail-action detail-action-primary">Try again</button>
              <Link href="/marketplace" className="detail-action detail-action-secondary">Browse Marketplace</Link>
              <Link href="/" className="detail-action detail-action-secondary">Home</Link>
            </div>
          </section>
        </Container>
      </main>
    </>
  );
}
