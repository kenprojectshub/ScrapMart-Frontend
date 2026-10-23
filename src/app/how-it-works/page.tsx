import Link from "next/link";
import { SiteHeader } from "@/components/layout/site-header";
import { Container } from "@/components/ui/container";

const buyerSteps = [
  { number: "01", title: "Discover materials", description: "Browse scrap listings and use search and filters to find suitable materials. Review the description, condition, asking price, quantity and location.", icon: "M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0Zm-2 5 6 6" },
  { number: "02", title: "Contact and agree", description: "Contact the vendor to discuss availability, quantity and final price. In this prototype, messages are not sent to a server.", icon: "M3 4h18v13H9l-6 4V4ZM7 8h10M7 12h7" },
  { number: "03", title: "Arrange delivery", description: "Agree on collection or delivery details directly with the vendor.", icon: "M3 6h12v12H3zM15 10h4l3 4v4h-7M6 18v2M18 18v2" },
  { number: "04", title: "Inspect and pay on delivery", description: "Receive and inspect the material, then pay at delivery. Do not send advance payment.", icon: "m12 3 8 3v6c0 4-4 7-8 9-4-2-8-5-8-9V6l8-3Zm-4 9 3 3 5-6" },
];

const vendorSteps = [
  { number: "01", title: "Profile and manual verification", description: "Vendor signup requires government-issued ID. An authorized administrator reviews it manually. Submission is not approval; pending vendors cannot publish.", icon: "m12 3 8 3v6c0 4-4 7-8 9-4-2-8-5-8-9V6l8-3Zm-4 9 3 3 5-6" },
  { number: "02", title: "List your material", description: "Add the material name, category, condition, price, quantity and location. You can prepare browser-local drafts in this prototype.", icon: "m3 7 9-4 9 4-9 4-9-4Zm0 0v10l9 4 9-4V7M12 11v10" },
  { number: "03", title: "Manage and agree", description: "Review your demo listings from the vendor dashboard and agree transaction details with the buyer.", icon: "M4 4h16v16H4zM8 9h8M8 14h8M8 18h4" },
  { number: "04", title: "Fulfill", description: "Discuss collection or delivery with the buyer and follow the Pay on Delivery policy.", icon: "M3 6h12v12H3zM15 10h4l3 4v4h-7M6 18v2M18 18v2" },
];

function JourneySteps({ steps }: { steps: typeof buyerSteps }) {
  return (
    <ol className="content-journey-timeline">
      {steps.map((step) => (
        <li key={step.number} className="content-step-card">
          <div className="content-step-marker"><span>{step.number}</span><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d={step.icon} /></svg></div>
          <h3>{step.title}</h3><p>{step.description}</p>
        </li>
      ))}
    </ol>
  );
}

export default function HowItWorksPage() {
  return (
    <>
      <SiteHeader />
      <main className="public-content-page how-it-works-page">
        <Container className="content-page-container">
          <header className="content-page-heading">
            <p className="content-eyebrow">From discovery to delivery</p><h1>How ScrapMart works</h1>
            <p>A marketplace prototype for discovering and listing scrap materials.</p>
          </header>
          <section className="content-journey-section" aria-labelledby="buyer-journey-title">
            <div className="content-section-heading">
              <div><p className="content-eyebrow">Buy</p><h2 id="buyer-journey-title" className="content-section-title">Find it. Agree. Receive.</h2><p className="content-intro">For buyers · discover materials and connect with vendors.</p></div>
              <Link href="/marketplace" className="detail-action detail-action-primary">Explore marketplace <span aria-hidden="true">→</span></Link>
            </div>
            <JourneySteps steps={buyerSteps} />
          </section>
          <section className="content-journey-section content-seller-journey" aria-labelledby="seller-journey-title">
            <div className="content-section-heading">
              <div><p className="content-eyebrow">Sell</p><h2 id="seller-journey-title" className="content-section-title">Give materials their next chapter.</h2><p className="content-intro">For vendors · verify, list, manage and fulfill.</p></div>
              <Link href="/onboarding?intent=sell" className="detail-action detail-action-secondary">Start selling <span aria-hidden="true">→</span></Link>
            </div>
            <JourneySteps steps={vendorSteps} />
          </section>
          <section className="content-payment-panel" aria-labelledby="how-payment-title">
            <span className="content-payment-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4"><path d="m12 3 8 3v6c0 4-4 7-8 9-4-2-8-5-8-9V6l8-3Z" /><path d="m8 12 3 3 5-6" /></svg></span>
            <div><p className="content-eyebrow">Safe payment</p><h2 id="how-payment-title" className="content-section-title">Pay only after delivery</h2><p className="content-intro">Receive the item before paying the vendor. ScrapMart&apos;s MVP uses Pay on Delivery; do not send advance payment.</p><p className="content-payment-methods">Cash, POS or transfer at delivery</p></div>
          </section>
          <aside className="content-transparency-panel" aria-labelledby="prototype-transparency-title">
            <span className="content-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><circle cx="12" cy="12" r="9" /><path d="M12 11v6M12 7h.01" /></svg></span>
            <div><h2 id="prototype-transparency-title">Prototype transparency</h2><p>This version uses browser-local demo listings. Account creation, identity verification, server messaging, and real transactions are not connected yet. Pay on Delivery is the intended payment policy; do not send advance payments.</p></div>
          </aside>
        </Container>
      </main>
    </>
  );
}
