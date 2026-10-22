import type { DemoListingView } from "@/lib/data/demo-listing-views";

// Query concepts for the current demo marketplace, not a backend contract.
export type DemoMarketplaceSort = "newest" | "price-low" | "price-high";

export type DemoMarketplaceQuery = {
  search: string;
  category: string;
  location: string;
  condition: string;
  minPrice: string;
  maxPrice: string;
  sort: DemoMarketplaceSort;
};

export function getDemoMarketplaceFilterOptions(listings: readonly DemoListingView[]): {
  categories: string[];
  locations: string[];
  conditions: string[];
} {
  return {
    categories: Array.from(new Set(listings.map((listing) => listing.category))).sort(),
    locations: Array.from(new Set(listings.map((listing) => listing.location))).sort(),
    conditions: Array.from(new Set(listings.map((listing) => listing.condition))).sort(),
  };
}

export function queryDemoMarketplaceListings(
  listings: readonly DemoListingView[],
  query: DemoMarketplaceQuery,
): DemoListingView[] {
  const {
    search: searchQuery,
    category: selectedCategory,
    location: selectedLocation,
    condition: selectedCondition,
    minPrice,
    maxPrice,
    sort: sortOption,
  } = query;
  return listings
    .filter((listing) => {
      const query = searchQuery.trim().toLowerCase();

      const matchesSearch =
        !query ||
        [
          listing.title,
          listing.description,
          listing.category,
          listing.location,
          listing.vendorName,
        ].some((value) => value.toLowerCase().includes(query));

      const matchesCategory =
        selectedCategory === "All" ||
        listing.category === selectedCategory;

      const matchesLocation =
        selectedLocation === "All" ||
        listing.location === selectedLocation;

      const matchesCondition =
        selectedCondition === "All" ||
        listing.condition === selectedCondition;

      const matchesMinPrice =
        minPrice === "" || listing.price >= Number(minPrice);

      const matchesMaxPrice =
        maxPrice === "" || listing.price <= Number(maxPrice);

      return (
        matchesSearch &&
        matchesCategory &&
        matchesLocation &&
        matchesCondition &&
        matchesMinPrice &&
        matchesMaxPrice
      );
    })
    .sort((a, b) => {
      if (sortOption === "price-low") {
        return a.price - b.price;
      }

      if (sortOption === "price-high") {
        return b.price - a.price;
      }

      return (
        new Date(b.createdAt).getTime() -
        new Date(a.createdAt).getTime()
      );
    });
}
