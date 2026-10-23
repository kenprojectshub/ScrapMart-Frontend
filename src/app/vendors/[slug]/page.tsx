
import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/layout/site-header";
import { ListingCard } from "@/components/marketplace/listing-card";
import { Container } from "@/components/ui/container";
import { Badge } from "@/components/ui/badge";
import { getDemoVendorProfile } from "@/lib/data/demo-listing-views";

type VendorProfilePageProps = {
  params: Promise<{ slug: string }>;
};

export default async function VendorProfilePage({
  params,
}: VendorProfilePageProps) {
  const { slug } = await params;

  const vendor = getDemoVendorProfile(slug);

  if (!vendor) {
    notFound();
  }

  const vendorListings = vendor.listings;
  const activeListings = vendorListings.length;

  const mapUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(vendor.location)}`;

  return (
    <>
      <SiteHeader />

      <main className="public-vendor-page min-h-screen py-7 sm:py-9">
        <Container>
          <Link
            href="/marketplace"
            className="detail-back-link"
          >
            ← Back to marketplace
          </Link>

          <section className="detail-panel vendor-profile-header">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
              <div
                className="vendor-profile-icon"
                aria-hidden="true"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4"><path d="M3 10h18l-2-6H5l-2 6ZM5 10v11h14V10M9 21v-7h6v7M3 10c0 3 4 3 4 0 0 3 5 3 5 0 0 3 5 3 5 0 0 3 4 3 4 0" /></svg>
              </div>

              <div className="min-w-0 flex-1">
                <p className="detail-eyebrow">Vendor in the demo marketplace</p>
                <h1 className="detail-title mt-2">
                  {vendor.vendorName}
                </h1>

                <div className="mt-2">
                  <Badge>Demo vendor profile</Badge>
                </div>

                <p className="mt-3 text-sm text-muted">
                  {vendor.location}
                </p>

                <p className="mt-3 max-w-2xl text-sm leading-6 text-muted">
                  This is a demo vendor profile. Real vendor verification is not connected.
                </p>

                <div className="mt-5 flex flex-wrap gap-3">
                  <Link
                    href={`/listings/${vendor.contactListingId}`}
                    className="detail-action detail-action-primary"
                  >
                    Contact vendor
                  </Link>

                  <a
                    href={mapUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="detail-action detail-action-secondary"
                  >
                    View area on map
                  </a>
                </div>
              </div>
            </div>
          </section>

          <section className="vendor-profile-summary mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="detail-panel p-5">
              <p className="text-sm text-muted">Listings in demo</p>
              <p className="mt-2 text-2xl font-bold text-text">
                {activeListings}
              </p>
            </div>

            <div className="detail-panel p-5">
              <p className="text-sm text-muted">Verification</p>
              <p className="mt-2 text-lg font-bold text-text">
                Not connected
              </p>
            </div>

            <div className="detail-panel p-5">
              <p className="text-sm text-muted">Rating / completed sales</p>
              <p className="mt-2 text-lg font-bold text-text">
                Not available yet
              </p>
              <p className="mt-1 text-xs text-muted">
                These metrics require vendor profile data.
              </p>
            </div>
          </section>

          <section className="vendor-profile-listings mt-9">
            <p className="detail-eyebrow">Explore materials</p>
            <h2 className="detail-section-title mt-2">
              Listings from {vendor.vendorName}
            </h2>

            <p className="mt-2 text-sm text-muted">
              Browse the items this vendor has listed in the demo marketplace.
            </p>

            <div className="vendor-profile-listing-grid mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {vendorListings.map((listing) => (
                <ListingCard key={listing.id} listing={listing} variant="marketplace" />
              ))}
            </div>
          </section>
        </Container>
      </main>
    </>
  );
}
