
"use client";

import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { SiteHeader } from "@/components/layout/site-header";
import { ListingCard } from "@/components/marketplace/listing-card";
import { Container } from "@/components/ui/container";
import { getDemoMarketplaceListings } from "@/lib/data/demo-listing-views";
import {
  getDemoMarketplaceFilterOptions,
  queryDemoMarketplaceListings,
  DEFAULT_DEMO_MARKETPLACE_STATE,
  parseDemoMarketplaceState,
  serializeDemoMarketplaceState,
  paginateDemoMarketplaceListings,
  type DemoMarketplaceState,
} from "@/lib/data/demo-marketplace-query";

// Presentation/discovery labels do not extend the canonical filter taxonomy.
// New category photographs: Pexels License (https://www.pexels.com/license/).
const discoveryCategories = [
  { label: "Clothes", image: "/images/category-clothes.jpg", placeholder: "♧" }, // https://www.pexels.com/photo/assorted-clothes-hanged-on-a-clothes-rack-6068952/
  { label: "Scrap Metal", image: "/images/category-metals.jpg", category: "Metals" },
  { label: "Aluminium", image: "/images/category-aluminium.jpg", placeholder: "Al" }, // https://www.pexels.com/photo/smashed-cans-in-close-up-shot-4593026/
  { label: "Copper", image: "/images/category-copper.jpg", placeholder: "Cu" }, // https://www.pexels.com/photo/close-up-photo-of-copper-wires-5279317/
  { label: "Iron", image: "/images/category-iron.jpg", placeholder: "Fe" }, // https://www.pexels.com/photo/close-up-of-stacked-rusty-iron-17367619/
  { label: "Electronics", image: "/images/category-electronics.jpg", category: "Electronics" },
  { label: "Car Parts", image: "/images/category-car-parts.jpg", placeholder: "⚙" }, // https://www.pexels.com/photo/battery-and-distributor-of-modern-car-4517069/
  { label: "Machinery", image: "/images/category-machinery.jpg", placeholder: "⚒" }, // https://www.pexels.com/photo/close-up-shot-of-metal-gears-4843915/
  { label: "Batteries", image: "/images/category-batteries.jpg", placeholder: "▥" }, // https://www.pexels.com/photo/close-up-photo-of-car-s-battery-4374843/
  { label: "Plastics", image: "/images/category-plastics.jpg", category: "Plastics" },
  { label: "Other", image: "/images/category-other.jpg", placeholder: "···" }, // https://www.pexels.com/photo/abstract-still-life-of-industrial-scrap-metal-30789632/
];


// Presentation labels/icons only; these do not extend the demo filter taxonomy.
const categoryPresentation: Record<string, { subtitle: string; color: string; icon: string }> = {
  Clothes: { subtitle: "Textiles & fabrics", color: "#64a3b4", icon: "m8 3-5 4 3 4 2-2v12h8V9l2 2 3-4-5-4-2 3h-2L8 3Z" },
  "Scrap Metal": { subtitle: "Ferrous & non-ferrous", color: "#00894c", icon: "m3 8 9-5 9 5-9 5-9-5Zm0 4 9 5 9-5M3 16l9 5 9-5" },
  Aluminium: { subtitle: "Cans & sheets", color: "#9256d2", icon: "M7 4h10v16H7zM9 1h6M10 8h4M10 12h4M10 16h4" },
  Copper: { subtitle: "Wire, tubes & more", color: "#c85439", icon: "M20 12a8 8 0 1 1-16 0 8 8 0 0 1 16 0Zm-3 0a5 5 0 1 1-10 0 5 5 0 0 1 10 0Z" },
  Iron: { subtitle: "Beams & structures", color: "#77635a", icon: "M20 12a8 8 0 1 1-16 0 8 8 0 0 1 16 0Zm-3 0a5 5 0 1 1-10 0 5 5 0 0 1 10 0Z" },
  Electronics: { subtitle: "Devices & e-waste", color: "#28a9cb", icon: "M4 3h16v12H4zM9 15v5M15 15v5M6 21h12M8 7h8M8 11h4" },
  "Car Parts": { subtitle: "Vehicle components", color: "#5364cd", icon: "m5 9 2-5h10l2 5M3 9h18v9H3zM6 18v3M18 18v3M6 13h2M16 13h2" },
  Machinery: { subtitle: "Industrial equipment", color: "#9b61ae", icon: "M7 7h10v10H7zM10 3v4M14 3v4M10 17v4M14 17v4M3 10h4M3 14h4M17 10h4M17 14h4" },
  Batteries: { subtitle: "Battery materials", color: "#d04947", icon: "M3 7h18v13H3zM6 4h3v3M15 4h3v3M6 13h5M8.5 10.5v5M15 13h3" },
  Plastics: { subtitle: "Bottles & packaging", color: "#2fafa9", icon: "M10 2h4v4l3 4v11H7V10l3-4V2ZM9 13h6M9 16h6" },
  Other: { subtitle: "Other materials", color: "#55939e", icon: "M4 12h.01M12 12h.01M20 12h.01" },
};

const allListings = getDemoMarketplaceListings();
const filterOptions = getDemoMarketplaceFilterOptions(allListings);
const { categories, locations, conditions } = filterOptions;

export default function MarketplacePage() {
  return (
    <Suspense
      fallback={
        <>
          <SiteHeader variant="marketplace" />
          <main className="marketplace-presentation min-h-screen bg-[#f4f7f5] pb-12 pt-6">
            <Container size="wide">
              <p role="status" className="text-muted">Loading marketplace...</p>
            </Container>
          </main>
        </>
      }
    >
      <MarketplaceFromQuery />
    </Suspense>
  );
}

function MarketplaceFromQuery() {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const state = parseDemoMarketplaceState(searchParams, filterOptions);
  const {
    search: searchQuery, category: selectedCategory, location: selectedLocation,
    condition: selectedCondition, minPrice, maxPrice, sort: sortOption,
  } = state;
  const filteredListings = queryDemoMarketplaceListings(allListings, state);
  const pagination = paginateDemoMarketplaceListings(filteredListings, state.page);

  function updateQuery(change: Partial<DemoMarketplaceState>, history: "push" | "replace" = "push") {
    // Read the latest URL so rapid inputs cannot overwrite a newer event's state.
    const current = parseDemoMarketplaceState(new URLSearchParams(window.location.search), filterOptions);
    const next = { ...current, ...change, page: change.page ?? 1 };
    next.page = paginateDemoMarketplaceListings(queryDemoMarketplaceListings(allListings, next), next.page).page;
    const query = serializeDemoMarketplaceState(next);
    const href = `${pathname}${query ? `?${query}` : ""}${window.location.hash}`;
    if (href !== `${window.location.pathname}${window.location.search}${window.location.hash}`) {
      // Native history integrates with Next.js without a server navigation.
      if (history === "replace") window.history.replaceState(null, "", href);
      else window.history.pushState(null, "", href);
    }
  }

  function clearFilters() {
    updateQuery(DEFAULT_DEMO_MARKETPLACE_STATE);
  }

  return (
    <>
      <SiteHeader variant="marketplace" />

      <main className="marketplace-presentation min-h-screen bg-[#f4f7f5] pb-12 pt-6">
        <Container size="wide">
          <section aria-labelledby="marketplace-title" className="marketplace-hero relative isolate overflow-hidden rounded-[28px] bg-[#063e2c] px-5 py-8 text-white sm:px-10 sm:py-10">
            <div className="marketplace-hero-photo" aria-hidden="true">
              <Image src="/images/category-metals.jpg" alt="" fill sizes="(max-width: 767px) 100vw, 55vw" className="object-cover" preload />
            </div>
            <div className="marketplace-hero-shade" aria-hidden="true" />
            <div className="marketplace-hero-content relative z-10">
            <p className="hero-eyebrow text-sm font-semibold text-[#b4e2c8]">Welcome to ScrapMart</p>
            <h1 id="marketplace-title" className="mt-4 max-w-xl text-3xl font-bold leading-[1.08] tracking-[-0.04em] sm:text-5xl">What scrap do you need today?</h1>
            <p className="mt-4 max-w-md text-sm leading-6 text-[#d2e5db] sm:text-base">Find scrap and reusable materials from vendors across Nigeria.</p>
            <form className="mt-6 max-w-3xl" onSubmit={(event) => {
              event.preventDefault();
              document.getElementById("marketplace-results")?.focus();
            }}>
              <label htmlFor="listing-search" className="sr-only">Search scrap materials</label>
              <div className="marketplace-search flex flex-col gap-2 rounded-2xl bg-white p-2 sm:flex-row sm:items-center">
                <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="ml-3 hidden h-5 w-5 shrink-0 text-[#63736c] sm:block"><circle cx="10.5" cy="10.5" r="6.5" /><path d="m16 16 4.5 4.5" /></svg>
                <input id="listing-search" type="search" value={searchQuery}
                  onChange={(event) => updateQuery({ search: event.target.value }, "replace")}
                  placeholder="Search engine, copper, battery..."
                  className="min-h-12 min-w-0 flex-1 rounded-xl px-4 text-[#15221b] outline-none placeholder:text-[#63736c] focus-visible:ring-2 focus-visible:ring-[#087b40]" />
                <button type="submit" className="min-h-12 rounded-xl bg-[#087b40] px-6 py-3 text-sm font-semibold text-white hover:bg-[#066333] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#087b40]">Search</button>
              </div>
              <p className="mt-3 text-xs leading-5 text-[#b6dfcc]">Popular: Toyota engine · copper wire · batteries · generator</p>
            </form>
            </div>
            <div className="hero-value-cards" aria-hidden="true">
              <div className="hero-value-card hero-value-leaf">
                <span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><path d="M6 18C3 7 12 3 21 3c0 9-4 18-15 15Zm0 0 9-9M3 21l3-3" /></svg></span>
                <p><strong>Cleaner</strong><br />environments</p>
              </div>
              <div className="hero-value-card hero-value-community">
                <span><svg viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="7" r="3" /><circle cx="4" cy="9" r="2.5" /><circle cx="20" cy="9" r="2.5" /><path d="M7 21v-4a5 5 0 0 1 10 0v4H7ZM1 19v-3a4 4 0 0 1 5-4 7 7 0 0 0-1 4v3H1Zm18 0v-3a7 7 0 0 0-1-4 4 4 0 0 1 5 4v3h-4Z" /></svg></span>
                <p><strong>Stronger</strong><br />communities</p>
              </div>
              <div className="hero-value-card hero-value-recycle">
                <span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m8 6 3-4 4 7M14 5l1 4-4-1M18 11l4 7h-8M18 15l-4 3 3 3M9 18H2l4-7M3 11h3l2 3" /></svg></span>
                <p><strong>More value</strong><br />from waste</p>
              </div>
            </div>
          </section>

          <section aria-labelledby="categories-title" className="marketplace-categories mt-9">
            <p className="text-xs font-bold uppercase tracking-widest text-[#087b40]">Browse quickly</p>
            <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
              <h2 id="categories-title" className="text-3xl font-bold tracking-[-0.035em] text-[#15221b] sm:text-4xl">Categories</h2>
              <Link href="/categories" className="category-view-all inline-flex min-h-11 items-center rounded-xl px-4 text-sm font-semibold text-[#087b40] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#087b40]">View all categories <span aria-hidden="true" className="ml-2">→</span></Link>
            </div>
            <div className="marketplace-category-rail mt-5 grid auto-cols-[122px] grid-flow-col gap-3 overflow-x-auto pb-2 lg:auto-cols-auto lg:grid-flow-row lg:grid-cols-11 lg:overflow-visible lg:pb-0">
              {discoveryCategories.map((item) => {
                const tileContent = (
                  <>
                    {item.image ? (
                      <Image src={item.image} alt={`${item.label} materials`} width={104} height={104} sizes="(min-width: 1024px) 7vw, 104px" className="category-tile-image aspect-square w-full rounded-xl object-cover" />
                    ) : (
                      <span aria-label="Image unavailable" className="flex aspect-square w-full flex-col items-center justify-center gap-1 rounded-xl bg-[linear-gradient(145deg,#edf2ef,#dce8df)] text-[#63736c]">
                        <span aria-hidden="true" className="text-3xl font-medium">{item.placeholder}</span>
                        <span className="text-[9px] font-normal">No image</span>
                      </span>
                    )}
                    <span className="category-icon-badge" style={{ color: categoryPresentation[item.label].color }} aria-hidden="true">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d={categoryPresentation[item.label].icon} /></svg>
                    </span>
                    <span className="category-tile-title">{item.label}</span>
                    <span className="category-tile-subtitle">{categoryPresentation[item.label].subtitle}</span>
                  </>
                );
                const tileClass = "marketplace-category-tile flex min-w-0 flex-col items-center gap-2 rounded-2xl border bg-white p-2 pb-3 text-xs font-semibold text-[#15221b]";
                return item.category ? (
                  <Link key={item.label} href={`/marketplace?category=${encodeURIComponent(item.category)}`}
                    aria-label={item.label === "Scrap Metal" ? "Scrap Metal: browse Metals" : `Browse ${item.label}`}
                    className={`${tileClass} transition-shadow hover:border-[#087b40] hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#087b40] ${selectedCategory === item.category ? "border-[#087b40] ring-1 ring-[#087b40]" : "border-[#dce4df]"}`}>
                    {tileContent}
                  </Link>
                ) : (
                  <div key={item.label} title="Presentation category only; no category filter available" className={`${tileClass} border-[#dce4df]`}>
                    {tileContent}
                  </div>
                );
              })}
            </div>
            <p className="category-demo-note mt-2 text-[11px] text-[#63736c]">Demo discovery categories · Electronics, Metals, Paper and Plastics are available in filters. Other tiles are presentation only.</p>
          </section>

          <section className="marketplace-filter-toolbar" aria-labelledby="refine-title">
            <h2 id="refine-title" className="filter-toolbar-heading">
              <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><path d="M3 4h18l-7 8v8l-4-2v-6L3 4Z" /></svg>
              Refine your search
            </h2>
            <div className="filter-toolbar-control">
              <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="m3 7 9-4 9 4-9 4-9-4Zm0 0v10l9 4 9-4V7M12 11v10" /></svg>
              <label htmlFor="listing-category">Category</label>
              <select
                  id="listing-category"
                  value={selectedCategory}
                  onChange={(event) => updateQuery({ category: event.target.value })}
                  className="marketplace-control w-full rounded-xl border border-[#dce6df] bg-white px-4 py-3 text-text outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                >
                  <option value="All">All categories</option>
                  {categories.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
            </div>
            <div className="filter-toolbar-control">
              <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Zm-5 0a2 2 0 1 1-4 0 2 2 0 0 1 4 0Z" /></svg>
              <label htmlFor="listing-location">Location</label>
              <select
                  id="listing-location"
                  value={selectedLocation}
                  onChange={(event) => updateQuery({ location: event.target.value })}
                  className="marketplace-control w-full rounded-xl border border-[#dce6df] bg-white px-4 py-3 text-text outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                >
                  <option value="All">All locations</option>
                  {locations.map((location) => (
                    <option key={location} value={location}>
                      {location}
                    </option>
                  ))}
                </select>
            </div>
            <div className="filter-toolbar-control">
              <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="m3 7 9-4 9 4-9 4-9-4Zm0 0v10l9 4 9-4V7M12 11v10" /></svg>
              <label htmlFor="listing-condition">Condition</label>
              <select
                  id="listing-condition"
                  value={selectedCondition}
                  onChange={(event) => updateQuery({ condition: event.target.value })}
                  className="marketplace-control w-full rounded-xl border border-[#dce6df] bg-white px-4 py-3 text-text outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                >
                  <option value="All">All conditions</option>
                  {conditions.map((condition) => (
                    <option key={condition} value={condition}>
                      {condition}
                    </option>
                  ))}
                </select>
            </div>
            <div className="filter-toolbar-price">
              <span aria-hidden="true">₦</span>
              <label className="sr-only" htmlFor="minimum-price">Min price (NGN)</label>
              <input
                    id="minimum-price"
                    type="number"
                    min="0"
                    step="any"
                    value={minPrice}
                    onChange={(event) => updateQuery({ minPrice: event.target.value }, "replace")}
                    placeholder="Min price"
                    className="marketplace-control w-full rounded-xl border border-[#dce6df] bg-white px-4 py-3 text-text outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                  />
            </div>
            <div className="filter-toolbar-price">
              <span aria-hidden="true">₦</span>
              <label className="sr-only" htmlFor="maximum-price">Max price (NGN)</label>
              <input
                    id="maximum-price"
                    type="number"
                    min="0"
                    step="any"
                    value={maxPrice}
                    onChange={(event) => updateQuery({ maxPrice: event.target.value }, "replace")}
                    placeholder="Max price"
                    className="marketplace-control w-full rounded-xl border border-[#dce6df] bg-white px-4 py-3 text-text outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                  />
            </div>
            <button type="button" onClick={clearFilters} className="filter-toolbar-clear">Clear filters</button>
            {minPrice !== "" && maxPrice !== "" && Number(minPrice) > Number(maxPrice) && (
              <p className="filter-price-error text-sm text-red-600" role="alert">Minimum price cannot be greater than maximum price.</p>
            )}
          </section>

          <section aria-labelledby="marketplace-results" className="marketplace-results-section mt-8">
            <p className="mb-2 text-xs font-bold uppercase tracking-widest text-[#087b40]">Explore materials</p>
            <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <h2 id="marketplace-results" tabIndex={-1} className="scroll-mt-6 rounded text-3xl font-bold tracking-[-0.035em] text-[#15221b] sm:text-4xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#087b40]">
                  Browse scrap
                </h2>

                <p className="mt-2 text-sm text-[#63736c]">
                  Demo marketplace · {pagination.total === 0 ? "0 listings" : `${pagination.start}–${pagination.end} of ${pagination.total} ${pagination.total === 1 ? "listing" : "listings"}`}
                </p>
              </div>

              <div className="flex items-center gap-3">
                <label
                  htmlFor="listing-sort"
                  className="shrink-0 text-sm font-medium text-[#63736c]"
                >
                  Sort by
                </label>

                <select
                  id="listing-sort"
                  value={sortOption}
                  onChange={(event) => updateQuery({ sort: event.target.value as DemoMarketplaceState["sort"] })}
                  className="marketplace-control w-full rounded-xl border border-[#dce6df] bg-white px-4 py-3 text-text outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                >
                  <option value="newest">Newest first</option>
                  <option value="price-low">Price: low to high</option>
                  <option value="price-high">Price: high to low</option>
                </select>
              </div>
            </div>

            {filteredListings.length > 0 ? (
              <div className="marketplace-card-grid grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {pagination.items.map((listing) => (
                  <ListingCard key={listing.id} listing={listing} variant="marketplace" />
                ))}
              </div>
            ) : (
              <div className="rounded-xl border border-border bg-white px-6 py-12 text-center">
                <h3 className="text-lg font-semibold text-text">
                  No matching listings
                </h3>

                <p className="mt-2 text-sm text-muted">
                  Try changing your search or filters to see available
                  materials.
                </p>

                <button
                  type="button"
                  onClick={clearFilters}
                  className="mt-5 min-h-11 rounded-lg bg-primary px-4 py-2 font-medium text-white transition hover:opacity-90"
                >
                  Clear filters
                </button>
              </div>
            )}
            {pagination.pageCount > 0 && (
              <nav aria-label="Marketplace pagination" className="mt-6 flex flex-wrap items-center justify-center gap-3">
                <button type="button" disabled={pagination.page === 1}
                  onClick={() => updateQuery({ page: pagination.page - 1 })}
                  className="detail-action detail-action-secondary disabled:cursor-not-allowed disabled:opacity-50">Previous</button>
                <span aria-current="page" aria-live="polite" aria-atomic="true" className="text-sm text-[#63736c]">Page {pagination.page} of {pagination.pageCount}</span>
                <button type="button" disabled={pagination.page === pagination.pageCount}
                  onClick={() => updateQuery({ page: pagination.page + 1 })}
                  className="detail-action detail-action-secondary disabled:cursor-not-allowed disabled:opacity-50">Next</button>
              </nav>
            )}
          </section>

          <aside aria-labelledby="payment-safety-title" className="mt-10 flex flex-col gap-5 rounded-[24px] border border-amber-300 bg-[#fffbeb] p-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <span aria-hidden="true" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-800">✓</span>
              <div>
                <h2 id="payment-safety-title" className="text-lg font-bold text-[#15221b]">Your money stays with you</h2>
                <p className="mt-1 text-sm leading-6 text-amber-800">ScrapMart uses Pay on Delivery. Never send money before receiving your item.</p>
              </div>
            </div>
            <Link href="/how-it-works" className="inline-flex min-h-12 shrink-0 items-center justify-center rounded-xl border border-[#dce4df] bg-white px-5 py-3 text-sm font-medium text-[#15221b] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#087b40]">Safety tips</Link>
          </aside>
        </Container>
      </main>
    </>
  );
}
