import Image from "next/image";
import Link from "next/link";
import { SiteHeader } from "@/components/layout/site-header";
import { Container } from "@/components/ui/container";

const categories = [
  {
    name: "Plastics",
    description: "Bottles, containers and other plastic materials",
    image: "/images/category-plastics.jpg",
    href: "/marketplace?category=plastics",
  },
  {
    name: "Metals",
    description: "Scrap metal, aluminium, copper and more",
    image: "/images/category-metals.jpg",
    href: "/marketplace?category=metals",
  },
  {
    name: "Electronics",
    description: "Old appliances and electronic scrap",
    image: "/images/category-electronics.jpg",
    href: "/marketplace?category=electronics",
  },
];

export default function Home() {
  return (
    <>
      <div className="payment-safety-strip bg-[#064d31] px-4 py-2 text-center text-xs font-bold leading-4 text-white">
        PAY ON DELIVERY · Never pay before receiving your item
      </div>
      <SiteHeader variant="homepage" />
      <main className="home-presentation public-content-page">
        <Container className="content-page-container">
          <section className="home-entry-hero" aria-labelledby="home-title">
            <div className="home-entry-copy">
              <p className="content-eyebrow">Nigerian scrap marketplace</p>
              <h1 id="home-title">Buy and sell scrap,<br /><span>simply.</span></h1>
              <p className="home-entry-description">Buy and sell reusable, used and scrap materials through a Nigerian marketplace built for local trade. No advance payment required.</p>
              <div className="content-action-row">
                <Link href="/marketplace" className="detail-action home-browse-action">Browse marketplace <span aria-hidden="true">→</span></Link>
                <Link href="/onboarding?intent=sell" className="detail-action home-sell-action">Start selling</Link>
              </div>
              <Link href="/how-it-works" className="home-explainer-link">See how ScrapMart works <span aria-hidden="true">↗</span></Link>
            </div>
            <div className="home-entry-photo">
              {/* Static local imagery; the moving-video hero remains deferred. */}
              <Image src="/images/hero-plastics.jpg" alt="Plastic materials collected for recycling in Lagos" fill preload
                sizes="(min-width: 1280px) 42vw, (min-width: 900px) 48vw, 100vw" className="object-cover" />
              <div className="home-photo-note">
                <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M6 18C3 7 12 3 21 3c0 9-4 18-15 15Zm0 0 9-9M3 21l3-3" /></svg>
                <div><p>Materials with a future.</p><span>A new purpose starts here.</span></div>
              </div>
            </div>
          </section>

          <section className="home-reassurance" aria-label="Marketplace reassurance">
            {[
              ["Browse materials", "Marketplace listings", "m3 7 9-4 9 4-9 4-9-4Zm0 0v10l9 4 9-4V7M12 11v10"],
              ["Connect locally", "Buyers and sellers", "M8 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm8 0a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM2 21v-4a6 6 0 0 1 12 0v4M14 13a6 6 0 0 1 8 4v4"],
              ["Pay on delivery", "No advance payment", "m12 3 8 3v6c0 4-4 7-8 9-4-2-8-5-8-9V6l8-3Zm-4 9 3 3 5-6"],
            ].map(([title, description, path]) => (
              <div key={title}>
                <span className="content-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d={path} /></svg></span>
                <div><h2>{title}</h2><p>{description}</p></div>
              </div>
            ))}
          </section>

          <section className="content-section" aria-labelledby="home-materials-title">
            <div className="content-section-heading">
              <div><p className="content-eyebrow">Explore materials</p><h2 id="home-materials-title" className="content-section-title">What are you looking for?</h2><p className="content-intro">Browse popular categories and find materials that match your needs.</p></div>
              <Link href="/categories" className="detail-action detail-action-secondary">View categories <span aria-hidden="true">→</span></Link>
            </div>
            <div className="home-material-grid">
              {categories.map((category) => (
                <Link key={category.name} href={category.href} className="content-material-card">
                  <div className="content-material-photo"><Image src={category.image} alt={`${category.name} scrap materials`} fill sizes="(min-width: 1280px) 28vw, (min-width: 768px) 33vw, 100vw" className="object-cover" /></div>
                  <div className="content-material-body"><div className="flex items-center justify-between gap-3"><h3>{category.name}</h3><span className="material-card-arrow" aria-hidden="true">↗</span></div><p>{category.description}</p></div>
                </Link>
              ))}
            </div>
            <Link href="/marketplace" className="content-text-link mt-4">View marketplace <span aria-hidden="true">→</span></Link>
          </section>

          <section className="content-section" aria-labelledby="home-journeys-title">
            <div className="content-section-heading"><div><p className="content-eyebrow">Two journeys. One marketplace.</p><h2 id="home-journeys-title" className="content-section-title">Find your next step.</h2></div><Link href="/how-it-works" className="content-text-link">How it works <span aria-hidden="true">→</span></Link></div>
            <div className="home-journey-grid">
              <article className="home-journey-card">
                <span className="content-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M3 3h2l3 13h11l3-10H6M9 21h.01M18 21h.01" /></svg></span>
                <p className="content-eyebrow mt-5">Buy</p><h3>Find materials.<br />Connect with sellers.</h3>
                <p>Explore available listings, compare materials, and contact vendors to discuss your purchase.</p>
                <ol className="home-journey-steps">{["Discover", "Contact / agree", "Delivery", "Pay on delivery"].map((step, index) => <li key={step}><span aria-hidden="true">0{index + 1}</span>{step}</li>)}</ol>
                <Link href="/marketplace" className="detail-action detail-action-primary">Browse materials <span aria-hidden="true">→</span></Link>
              </article>
              <article className="home-journey-card home-seller-card">
                <span className="content-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M3 10h18l-2-6H5l-2 6ZM5 10v11h14V10M9 21v-7h6v7" /></svg></span>
                <p className="content-eyebrow mt-5">Sell</p><h3>Give your scrap<br />a new market.</h3>
                <p>Create listings for your materials and connect with people looking to buy.</p>
                <ol className="home-journey-steps">{["Verify", "List", "Manage", "Fulfill"].map((step, index) => <li key={step}><span aria-hidden="true">0{index + 1}</span>{step}</li>)}</ol>
                <p className="home-verification-note">Vendor signup requires government-issued ID and manual administrator review. Submission does not mean approval; pending vendors cannot publish.</p>
                <Link href="/onboarding?intent=sell" className="detail-action detail-action-secondary">Start selling <span aria-hidden="true">→</span></Link>
              </article>
            </div>
            <p className="content-prototype-note">These journeys describe the MVP. Account creation, verification, server messaging and real transactions are not connected in this prototype.</p>
          </section>

          <section className="content-payment-panel content-section" aria-labelledby="home-payment-title">
            <span className="content-payment-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4"><path d="m12 3 8 3v6c0 4-4 7-8 9-4-2-8-5-8-9V6l8-3Z" /><path d="m8 12 3 3 5-6" /></svg></span>
            <div><p className="content-eyebrow">Safe payment</p><h2 id="home-payment-title" className="content-section-title">Pay only after delivery</h2><p className="content-intro">Agree on the materials and details with the vendor. Pay after receiving your item; do not send advance payment.</p><p className="content-payment-methods">Cash, POS or transfer at delivery</p></div>
          </section>
          <section className="home-final-callout" aria-labelledby="home-start-title">
            <div><p className="content-eyebrow">Where opportunity begins</p><h2 id="home-start-title" className="content-section-title">A straightforward way to trade.</h2></div>
            <div className="content-action-row"><Link href="/onboarding" className="detail-action detail-action-primary">Get started <span aria-hidden="true">→</span></Link><Link href="/login" className="detail-action detail-action-secondary">Log in</Link></div>
          </section>
        </Container>
      </main>
    </>
  );
}
