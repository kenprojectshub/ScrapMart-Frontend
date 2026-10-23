
"use client";

import Link from "next/link";
import Image from "next/image";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { SiteHeader } from "@/components/layout/site-header";
import { Container } from "@/components/ui/container";
import { Badge } from "@/components/ui/badge";
import { ContactVendorForm } from "@/components/marketplace/contact-vendor-form";
import { ListingPhoto } from "@/components/marketplace/listing-photo";
import {
  makeDemoVendorSlug,
  resolveDemoListingDetail,
} from "@/lib/data/demo-listing-views";
import {
  getVendorDemoListings,
  subscribeToVendorDemoListings,
  type VendorDemoListingsReadResult,
} from "@/lib/data/vendor-listings";

function formatPrice(price: number) {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(price);
}

export default function ListingDetailsPage() {
  const params = useParams<{ id: string }>();
  const id = params.id;

  const [readResult, setReadResult] = useState<VendorDemoListingsReadResult | null>(null);

  function refreshListings() {
    setReadResult(getVendorDemoListings());
  }

  useEffect(() => {
    const unsubscribe = subscribeToVendorDemoListings(refreshListings);
    let active = true;
    // Read after mount; avoid updating state after effect cleanup.
    queueMicrotask(() => {
      if (active) refreshListings();
    });
    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  const detail = resolveDemoListingDetail(id, readResult);
  const listing = detail.status === "found" ? detail.listing : undefined;
  const readError = detail.status === "error" ? detail : null;
  const isLoading = detail.status === "loading";

  if (isLoading) {
    return (
      <>
        <SiteHeader />
        <main className="listing-detail-page min-h-screen py-12">
          <Container>
            <p className="detail-state-panel text-muted" role="status">
              Loading listing details...
            </p>
          </Container>
        </main>
      </>
    );
  }

  if (!listing) {
    return (
      <>
        <SiteHeader />
        <main className="listing-detail-page min-h-screen py-12">
          <Container>
            <div className="detail-state-panel rounded-2xl border border-border bg-white p-8 text-center">
              <h1 className="text-2xl font-bold text-text">
                {readError
                  ? readError.reason === "corrupt-data"
                    ? "Saved demo listings could not be read"
                    : "Browser storage is unavailable"
                  : "Listing not found"}
              </h1>
              <p className="mt-3 text-muted" role={readError ? "alert" : undefined}>
                {readError
                  ? readError.reason === "corrupt-data"
                    ? "The saved data in this browser is invalid. It has not been changed."
                    : "Your saved demo listings could not be accessed. Try again when browser storage is available."
                  : "This listing may have been removed or is not available in this browser."}
              </p>
              {readError && (
                <button
                  type="button"
                  onClick={refreshListings}
                  className="detail-action detail-action-secondary mt-6 mr-3"
                >
                  Try again
                </button>
              )}
              <Link
                href="/marketplace"
                className="detail-action detail-action-primary mt-6"
              >
                Return to marketplace
              </Link>
            </div>
          </Container>
        </main>
      </>
    );
  }

  const isVendorDemoListing = listing.source === "browser-demo";

  // Same illustrative fallback used by Marketplace; the saved photo stays above it.
  const categoryIllustration = ({
    Metals: "/images/category-metals.jpg",
    Plastics: "/images/category-plastics.jpg",
    Electronics: "/images/category-electronics.jpg",
  } as Record<string, string>)[listing.category];

  const staticImageSrc = listing.imageSrc || categoryIllustration;

  const vendorSlug = makeDemoVendorSlug(listing.vendorName);
  const mapUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(listing.location)}`;

  return (
    <>
      <SiteHeader />

      <main className="listing-detail-page min-h-screen py-7 sm:py-9">
        <Container>
          <Link href="/marketplace" className="detail-back-link">← Back to marketplace</Link>

          <div className="listing-detail-layout">
            <section className="min-w-0 space-y-5" aria-labelledby="listing-title">
              <div className="detail-identity">
                <p className="detail-eyebrow">Listing details</p>
                <h1 id="listing-title" className="detail-title">{listing.title}</h1>
                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <Badge className="detail-category-badge">{listing.category}</Badge>
                  <Badge>{listing.condition}</Badge>
                  <Badge>Verification not connected</Badge>
                  {isVendorDemoListing && <Badge>Browser demo listing</Badge>}
                </div>
              </div>

              <div className="detail-listing-media">
                {staticImageSrc ? (
                  <Image src={staticImageSrc} alt={listing.imageSrc ? listing.title : `${listing.category} category illustration; not a photo of this item`}
                    fill loading="eager" sizes="(min-width: 1680px) 1000px, (min-width: 1280px) calc(100vw - 650px), (min-width: 1000px) 60vw, 100vw" className="object-cover" />
                ) : (
                  <div className="detail-media-fallback" aria-label={`${listing.category} category illustration; not a photo of this item`}>
                    <svg aria-hidden="true" viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="1.5">
                      <path d="m16 34 34-18 34 18-34 18-34-18Zm0 0v34l34 18 34-18V34M50 52v34M32 26l34 18" />
                    </svg>
                    <span>{listing.category}</span>
                  </div>
                )}
                <ListingPhoto listingId={listing.id} category={listing.category} title={listing.title}
                  className="detail-photo-layer" />
                {!listing.imageSrc && (
                  <p className="detail-media-caption">Category illustration · not a photo of this item</p>
                )}
              </div>

              <section className="detail-panel detail-information" aria-labelledby="material-details-title">
                <p className="detail-eyebrow">About this material</p>
                <h2 id="material-details-title" className="detail-section-title">Material details</h2>
                <dl className="detail-metadata-grid">
                  <div>
                    <span className="detail-metadata-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="m3 7 9-4 9 4-9 4-9-4Zm0 0v10l9 4 9-4V7M12 11v10" /></svg></span>
                    <dt>Available quantity</dt><dd>{listing.quantity}</dd>
                  </div>
                  <div>
                    <span className="detail-metadata-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Zm-5 0a2 2 0 1 1-4 0 2 2 0 0 1 4 0Z" /></svg></span>
                    <dt>Location</dt><dd>{listing.location}</dd>
                  </div>
                  <div>
                    <span className="detail-metadata-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="m12 3 8 4v6c0 4-4 6-8 8-4-2-8-4-8-8V7l8-4Z" /><path d="m8 12 3 3 5-6" /></svg></span>
                    <dt>Condition</dt><dd>{listing.condition}</dd>
                  </div>
                  <div>
                    <span className="detail-metadata-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M3 6h12v12H3zM15 10h4l3 4v4h-7M6 18v2M18 18v2" /></svg></span>
                    <dt>Payment method</dt><dd>Pay on delivery</dd>
                  </div>
                </dl>
                <div className="detail-description">
                  <h2 className="detail-section-title">Description</h2>
                  <p>{listing.description}</p>
                </div>
              </section>
            </section>

            <aside className="detail-support" aria-label="Price, vendor and enquiry">
              <section className="detail-panel detail-price-panel" aria-labelledby="listing-price-title">
                <h2 id="listing-price-title" className="detail-eyebrow">Listing price</h2>
                <p className="detail-price">{formatPrice(listing.price)}<span> / {listing.unit}</span></p>
                <p className="detail-price-policy">Pay on delivery</p>
              </section>

              <section className="detail-panel detail-vendor-panel" aria-labelledby="vendor-information-title">
                <h2 id="vendor-information-title" className="detail-section-title">Vendor information</h2>
                <div className="detail-vendor-identity">
                  <span className="detail-store-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M3 10h18l-2-6H5l-2 6ZM5 10v11h14V10M9 21v-7h6v7M3 10c0 3 4 3 4 0 0 3 5 3 5 0 0 3 5 3 5 0 0 3 4 3 4 0" /></svg></span>
                  <div className="min-w-0"><p className="detail-vendor-name">{listing.vendorName}</p><p className="detail-muted mt-1">{listing.location}</p></div>
                </div>
                <Badge>Verification not connected</Badge>
                {isVendorDemoListing ? (
                  <p className="detail-local-notice">This is a local prototype listing. A public vendor profile
                    will be available when vendor accounts are connected to the backend.</p>
                ) : (
                  <Link href={`/vendors/${vendorSlug}`} className="detail-action detail-action-secondary mt-5 w-full">View vendor profile</Link>
                )}
                <a href={mapUrl} target="_blank" rel="noreferrer" className="detail-action detail-action-secondary mt-3 w-full">View location on map</a>
              </section>

              <ContactVendorForm vendorName={listing.vendorName} listingTitle={listing.title} />

              <section className="detail-panel detail-safety-panel" aria-labelledby="delivery-safety-title">
                <div className="flex items-start gap-3">
                  <span className="detail-metadata-icon shrink-0" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><path d="m12 3 8 3v6c0 4-4 7-8 9-4-2-8-5-8-9V6l8-3Z" /><path d="m8 12 3 3 5-6" /></svg></span>
                  <div><p className="detail-eyebrow">Pay on Delivery</p><h2 id="delivery-safety-title" className="detail-section-title">Pay only after delivery</h2></div>
                </div>
                <p className="detail-muted mt-3">Cash, POS or transfer at delivery</p>
                <h3 className="mt-5 text-sm font-semibold text-[#28543c]">Buying safely</h3>
                <ul className="detail-safety-list">
                  <li>Inspect the material before agreeing to buy.</li>
                  <li>Confirm the quantity and final price with the vendor.</li>
                  <li>Use pay on delivery; do not send advance payment.</li>
                  <li>Arrange collection details directly with the vendor.</li>
                </ul>
              </section>
            </aside>
          </div>
        </Container>
      </main>
    </>
  );
}
