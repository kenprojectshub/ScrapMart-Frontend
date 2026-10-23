import { demoListings } from "@/lib/data/listings";
import type {
  VendorDemoListing,
  VendorDemoListingsReadResult,
} from "@/lib/data/vendor-listings";

// Display data for the current demo screens, not a backend or domain DTO.
export type DemoListingView = {
  id: string;
  title: string;
  imageSrc?: string;
  category: string;
  price: number;
  unit: string;
  condition: string;
  location: string;
  vendorName: string;
  quantity: string;
  description: string;
  createdAt: string;
  source: "fixture" | "browser-demo";
};

export type DemoListingDetailResult =
  | { status: "loading" }
  | { status: "found"; listing: DemoListingView }
  | { status: "not-found" }
  | Extract<VendorDemoListingsReadResult, { status: "error" }>;

export type DemoVendorProfileView = {
  vendorName: string;
  location: string;
  contactListingId: string;
  listings: DemoListingView[];
};

export function getDemoMarketplaceListings(): DemoListingView[] {
  // Explicit projection keeps fixture-only fields out of the presentation view.
  // Browser-created listings intentionally never enter this collection.
  return demoListings.map((listing) => ({
    id: listing.id,
    title: listing.title,
    imageSrc: listing.imageSrc,
    category: listing.category,
    price: listing.price,
    unit: listing.unit,
    condition: listing.condition,
    location: listing.location,
    vendorName: listing.vendorName,
    quantity: listing.quantity,
    description: listing.description,
    createdAt: listing.createdAt,
    source: "fixture",
  }));
}

function toBrowserDemoListingView(listing: VendorDemoListing): DemoListingView {
  return {
    id: listing.id,
    title: listing.title,
    category: listing.category,
    price: listing.price,
    unit: listing.unit,
    condition: listing.condition,
    location: listing.location,
    vendorName: listing.vendorName?.trim() || "Your Demo Shop",
    quantity: `${listing.quantity} ${listing.unit}${listing.quantity === 1 ? "" : "s"}`,
    description: listing.description,
    createdAt: listing.createdAt,
    source: "browser-demo",
  };
}

export function resolveDemoListingDetail(
  id: string,
  localReadResult: VendorDemoListingsReadResult | null,
): DemoListingDetailResult {
  const fixture = getDemoMarketplaceListings().find((listing) => listing.id === id);
  if (fixture) return { status: "found", listing: fixture };
  if (localReadResult === null) return { status: "loading" };
  if (localReadResult.status === "error") return localReadResult;

  const localListing = localReadResult.listings.find((listing) => listing.id === id);
  return localListing
    ? { status: "found", listing: toBrowserDemoListingView(localListing) }
    : { status: "not-found" };
}

export function makeDemoVendorSlug(name: string): string {
  return name.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

export function getDemoVendorProfile(slug: string): DemoVendorProfileView | undefined {
  const listings = getDemoMarketplaceListings().filter(
    (listing) => makeDemoVendorSlug(listing.vendorName) === slug,
  );
  const firstListing = listings[0];
  if (!firstListing) return undefined;

  return {
    vendorName: firstListing.vendorName,
    location: firstListing.location,
    contactListingId: firstListing.id,
    listings,
  };
}
