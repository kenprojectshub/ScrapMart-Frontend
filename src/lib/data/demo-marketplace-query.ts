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

export const DEMO_MARKETPLACE_PAGE_SIZE = 4;

export type DemoMarketplaceState = DemoMarketplaceQuery & { page: number };

export const DEFAULT_DEMO_MARKETPLACE_STATE: DemoMarketplaceState = {
  search: "", category: "All", location: "All", condition: "All",
  minPrice: "", maxPrice: "", sort: "newest", page: 1,
};

type FilterOptions = ReturnType<typeof getDemoMarketplaceFilterOptions>;

// Frontend URL state only; these names do not describe an API request.
export function parseDemoMarketplaceState(
  params: Pick<URLSearchParams, "get">,
  options: FilterOptions,
): DemoMarketplaceState {
  function price(name: string): string {
    const value = params.get(name) ?? "";
    return /^-?(?:\d+(?:\.\d+)?|\.\d+)(?:e[+-]?\d+)?$/i.test(value)
      && Number.isFinite(Number(value)) && Number(value) >= 0 ? value : "";
  }
  const category = (params.get("category") ?? "").trim().toLowerCase();
  const location = params.get("location") ?? "";
  const condition = params.get("condition") ?? "";
  const sort = params.get("sort");
  const rawPage = params.get("page") ?? "";
  const page = Number(rawPage);
  return {
    search: params.get("search") ?? "",
    category: options.categories.find((value) => value.toLowerCase() === category) ?? "All",
    location: options.locations.includes(location) ? location : "All",
    condition: options.conditions.includes(condition) ? condition : "All",
    minPrice: price("minPrice"),
    maxPrice: price("maxPrice"),
    sort: sort === "price-low" || sort === "price-high" ? sort : "newest",
    page: /^\d+$/.test(rawPage) && Number.isSafeInteger(page) && page >= 1 ? page : 1,
  };
}

export function serializeDemoMarketplaceState(state: DemoMarketplaceState): string {
  const params = new URLSearchParams();
  for (const key of ["search", "category", "location", "condition", "minPrice", "maxPrice", "sort"] as const) {
    if (state[key] !== DEFAULT_DEMO_MARKETPLACE_STATE[key]) params.set(key, state[key]);
  }
  if (Number.isSafeInteger(state.page) && state.page > 1) params.set("page", String(state.page));
  return params.toString();
}

// Apply only after the existing query has filtered and ordered the collection.
export function paginateDemoMarketplaceListings<T>(listings: readonly T[], requestedPage: number) {
  const total = listings.length;
  const pageCount = Math.ceil(total / DEMO_MARKETPLACE_PAGE_SIZE);
  const page = Math.min(Math.max(1, Number.isSafeInteger(requestedPage) ? requestedPage : 1), Math.max(1, pageCount));
  const offset = (page - 1) * DEMO_MARKETPLACE_PAGE_SIZE;
  return {
    items: listings.slice(offset, offset + DEMO_MARKETPLACE_PAGE_SIZE),
    page, pageCount, total,
    start: total === 0 ? 0 : offset + 1,
    end: Math.min(offset + DEMO_MARKETPLACE_PAGE_SIZE, total),
  };
}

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
