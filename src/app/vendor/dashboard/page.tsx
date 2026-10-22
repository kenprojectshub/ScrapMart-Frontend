
"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { SiteHeader } from "@/components/layout/site-header";
import {
  deleteVendorDemoListing,
  getVendorDemoListings,
  hasVendorDemoListing,
  subscribeToVendorDemoListings,
  type VendorDemoListingsReadResult,
} from "@/lib/data/vendor-listings";
import { deleteVendorDemoPhoto } from "@/lib/data/vendor-listing-photos";

import {
  getVendorDemoDrafts,
  deleteVendorDemoDraft,
  subscribeToVendorDemoDrafts,
  type VendorDemoDraftsReadResult,
} from "@/lib/data/vendor-drafts";

const sampleListings = [
  {
    title: "Clean Aluminium Scrap",
    category: "Metals",
    price: "₦3,200/kg",
    status: "Sample",
  },
  {
    title: "Used Plastic Bottles",
    category: "Plastics",
    price: "₦450/kg",
    status: "Sample",
  },
];

export default function VendorDashboardPage() {
  const [readResult, setReadResult] = useState<VendorDemoListingsReadResult | null>(null);
  const listings = readResult?.status === "success" ? readResult.listings : [];

  function refreshListings() {
    setReadResult(getVendorDemoListings());
  }
  const [removingIds, setRemovingIds] = useState<string[]>([]);
  const removalInProgress = useRef(new Set<string>());
  const [removalFeedback, setRemovalFeedback] = useState<{
    error: boolean;
    message: string;
  } | null>(null);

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

  async function handleDelete(id: string, title: string) {
    if (removalInProgress.current.has(id)) {
      return;
    }

    const confirmed = window.confirm(
      `Remove "${title}" from this browser's demo listings?`,
    );

    if (!confirmed) {
      return;
    }

    removalInProgress.current.add(id);
    setRemovingIds((current) => [...current, id]);
    setRemovalFeedback(null);
    let phase: "read" | "photo" | "metadata" = "read";

    try {
      if (!hasVendorDemoListing(id)) {
        refreshListings();
        setRemovalFeedback({ error: false, message: "This demo listing is no longer present." });
        return;
      }

      phase = "photo";
      await deleteVendorDemoPhoto(id);
      phase = "metadata";
      const result = deleteVendorDemoListing(id);
      refreshListings();

      if (!result.removed) {
        setRemovalFeedback({ error: false, message: "This demo listing was already unavailable; this operation did not remove its metadata." });
      }
    } catch {
      refreshListings();
      setRemovalFeedback({
        error: true,
        message: phase === "metadata"
          ? "Photo cleanup completed, but listing metadata removal could not be completed or confirmed. Please retry."
          : phase === "photo"
            ? "Removal could not be completed because photo cleanup failed. Listing metadata was not removed. Please retry."
            : "Saved demo listings could not be read. Removal was not started. Please retry.",
      });
    } finally {
      removalInProgress.current.delete(id);
      setRemovingIds((current) => current.filter((entry) => entry !== id));
    }
  }

  return (
    <>
      <SiteHeader />

      <main className="mx-auto max-w-screen-xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm font-medium text-primary">
              SELLER WORKSPACE
            </p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight text-text">
              Vendor dashboard
            </h1>
            <p className="mt-2 text-muted">
              Manage your shop and the scrap materials you offer.
            </p>
          </div>

          <Link
            href="/vendor/listings/new"
            className="inline-flex items-center justify-center rounded-md bg-primary px-5 py-3 font-medium text-white transition-colors hover:bg-primary-hover"
          >
            + Create listing
          </Link>
        </div>

        <section
          aria-label="Shop verification status"
          className="mt-8 rounded-xl border border-amber-300 bg-amber-50 p-5"
        >
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <h2 className="font-semibold text-amber-950">
                Vendor verification required
              </h2>
              <p className="mt-1 text-sm leading-6 text-amber-900">
                Identity verification is not connected in this prototype.
                This demo status does not represent a real verification check.
              </p>
            </div>
            <span className="w-fit rounded-full border border-amber-300 px-3 py-1 text-xs font-semibold text-amber-900">
              Not verified
            </span>
          </div>
        </section>

        <section
          aria-label="Shop overview"
          className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
        >
          <div className="rounded-xl border border-border bg-surface p-5">
            <p className="text-sm text-muted">Your demo listings</p>
            <p className="mt-2 text-3xl font-bold text-text">
              {readResult?.status === "success" ? listings.length : "—"}
            </p>
            <p className="mt-1 text-sm text-muted">
              Saved in this browser
            </p>
          </div>

          <div className="rounded-xl border border-border bg-surface p-5">
            <p className="text-sm text-muted">Shop location</p>
            <p className="mt-2 text-xl font-bold text-text">Lagos, Nigeria</p>
            <p className="mt-1 text-sm text-muted">
              Example location; shop profile is not connected
            </p>
          </div>

          <div className="rounded-xl border border-border bg-surface p-5">
            <p className="text-sm text-muted">Orders</p>
            <p className="mt-2 text-3xl font-bold text-text">0</p>
            <p className="mt-1 text-sm text-muted">
              Order data is not connected yet
            </p>
          </div>
        </section>

        <section className="mt-10">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold text-text">
                Your demo listings
              </h2>
              <p className="mt-1 text-sm text-muted">
                Listings created here are stored only in this browser and are not published to the public marketplace.
              </p>
            </div>

            <Link
              href="/vendor/listings/new"
              className="text-sm font-semibold text-primary hover:underline"
            >
              Add a material
            </Link>
          </div>

          {removalFeedback && (
            <p
              role={removalFeedback.error ? "alert" : "status"}
              className="mt-4 rounded-lg border border-border bg-surface p-3 text-sm text-text"
            >
              {removalFeedback.message}
            </p>
          )}

          <div className="mt-4 overflow-hidden rounded-xl border border-border">
            {readResult === null ? (
              <p className="p-5 text-sm text-muted">
                Loading your demo listings...
              </p>
            ) : readResult.status === "error" ? (
              <div className="p-6 text-center">
                <h3 className="font-semibold text-text">
                  {readResult.reason === "corrupt-data"
                    ? "Saved demo listings could not be read"
                    : "Browser storage is unavailable"}
                </h3>
                <p role="alert" className="mt-2 text-sm text-muted">
                  {readResult.reason === "corrupt-data"
                    ? "The saved data in this browser is invalid. It has not been changed."
                    : "Your saved demo listings could not be accessed. Try again when browser storage is available."}
                </p>
                <button
                  type="button"
                  onClick={refreshListings}
                  className="mt-4 rounded-md border border-border px-4 py-2 font-medium text-text hover:bg-background"
                >
                  Try again
                </button>
              </div>
            ) : listings.length === 0 ? (
              <div className="p-6 text-center">
                <h3 className="font-semibold text-text">
                  No demo listings created yet
                </h3>
                <p className="mt-2 text-sm text-muted">
                  Create a listing to see it appear here.
                </p>
                <Link
                  href="/vendor/listings/new"
                  className="mt-4 inline-flex rounded-md bg-primary px-4 py-2 font-medium text-white hover:bg-primary-hover"
                >
                  Create your first listing
                </Link>
              </div>
            ) : (
              listings.map((listing) => (
                <article
                  key={listing.id}
                  className="flex flex-col justify-between gap-4 border-b border-border p-4 last:border-b-0 sm:flex-row sm:items-center"
                >
                  <div className="min-w-0">
                    <h3 className="font-semibold text-text">
                      {listing.title}
                    </h3>
                    <p className="mt-1 text-sm text-muted">
                      {listing.category} · {listing.condition} ·{" "}
                      {listing.quantity.toLocaleString("en-NG")} {listing.unit}
                    </p>
                    <p className="mt-1 text-sm text-muted">
                      📍 {listing.location}
                    </p>
                    {listing.photoName && (
                      <p className="mt-1 truncate text-xs text-muted">
                        Selected photo: {listing.photoName}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-3 sm:justify-end">
                    <span className="font-semibold text-primary">
                      ₦{listing.price.toLocaleString("en-NG")}/{listing.unit}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleDelete(listing.id, listing.title)}
                      disabled={removingIds.includes(listing.id)}
                      aria-busy={removingIds.includes(listing.id)}
                      className="rounded-md border border-red-200 px-3 py-2 text-sm font-medium text-red-700 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {removingIds.includes(listing.id) ? "Removing..." : "Remove"}
                    </button>
                  </div>
                </article>
              ))
            )}
          </div>
        </section>

        <VendorDraftsSection />

        <section className="mt-8">
          <h2 className="text-xl font-bold text-text">
            Example marketplace listings
          </h2>
          <p className="mt-1 text-sm text-muted">
            These are illustrative examples, not listings owned by your shop.
          </p>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {sampleListings.map((listing) => (
              <div
                key={listing.title}
                className="rounded-xl border border-border bg-surface p-5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-semibold text-text">
                      {listing.title}
                    </h3>
                    <p className="mt-1 text-sm text-muted">
                      {listing.category}
                    </p>
                  </div>
                  <span className="rounded-full bg-background px-3 py-1 text-xs text-muted">
                    {listing.status}
                  </span>
                </div>
                <p className="mt-3 font-semibold text-primary">
                  {listing.price}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-8 rounded-xl border border-border bg-surface p-5">
          <h2 className="font-semibold text-text">Selling safely</h2>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-6 text-muted">
            <li>Keep your listing descriptions and prices accurate.</li>
            <li>Agree on collection and delivery details with the buyer.</li>
            <li>ScrapMart&apos;s MVP uses pay-on-delivery.</li>
            <li>Never claim verification until it has actually been completed.</li>
          </ul>
        </section>
      </main>
    </>
  );
}

// Draft state and failures are deliberately independent of complete demo listings.
function VendorDraftsSection() {
  const [readResult, setReadResult] = useState<VendorDemoDraftsReadResult | null>(null);
  const [removingIds, setRemovingIds] = useState<string[]>([]);
  const removalInProgress = useRef(new Set<string>());
  const [feedback, setFeedback] = useState<{ error: boolean; message: string } | null>(null);

  function refreshDrafts() {
    setReadResult(getVendorDemoDrafts());
  }

  useEffect(() => {
    const unsubscribe = subscribeToVendorDemoDrafts(refreshDrafts);
    let active = true;
    queueMicrotask(() => {
      if (active) refreshDrafts();
    });
    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  async function handleRemove(id: string, title: string) {
    if (removalInProgress.current.has(id)) return;
    if (!window.confirm(`Remove "${title}" from this browser's demo drafts?`)) return;
    removalInProgress.current.add(id);
    setRemovingIds((current) => [...current, id]);
    setFeedback(null);
    let phase: "read" | "photo" | "metadata" = "read";
    let photoDeleted = false;
    try {
      const current = getVendorDemoDrafts();
      if (current.status === "error") throw new Error("Drafts could not be read.");
      const draft = current.drafts.find((entry) => entry.id === id);
      if (!draft) {
        setFeedback({ error: false, message: "This demo draft is no longer present." });
        return;
      }
      if (draft.photoName) {
        phase = "photo";
        await deleteVendorDemoPhoto(id);
        photoDeleted = true;
      }
      phase = "metadata";
      const result = deleteVendorDemoDraft(id);
      setFeedback({ error: false, message: result.removed
        ? "Demo draft removed from this browser."
        : "This demo draft was already unavailable; this operation did not remove its metadata." });
    } catch {
      setFeedback({ error: true, message: phase === "read"
        ? "Saved demo drafts could not be read. Removal was not started. Please retry."
        : phase === "photo"
          ? "Draft removal could not be completed because photo cleanup failed. Draft metadata was not removed. Please retry."
          : photoDeleted
            ? "Photo cleanup completed, but draft metadata removal could not be completed or confirmed. Please retry."
            : "Draft metadata removal could not be completed or confirmed. Please retry." });
    } finally {
      refreshDrafts();
      removalInProgress.current.delete(id);
      setRemovingIds((current) => current.filter((entry) => entry !== id));
    }
  }

  const drafts = readResult?.status === "success" ? readResult.drafts : [];
  const fieldLabels = [
    ["vendorName", "Shop / vendor name"],
    ["title", "Title input"],
    ["description", "Description"],
    ["category", "Category"],
    ["condition", "Condition"],
    ["price", "Price input (NGN)"],
    ["quantity", "Quantity input"],
    ["unit", "Unit"],
    ["location", "Location"],
  ] as const;

  return (
    <section aria-labelledby="demo-drafts-title" className="mt-10">
      <h2 id="demo-drafts-title" className="text-xl font-bold text-text">Browser-demo drafts</h2>
      <p className="mt-1 text-sm text-muted">
        Drafts are saved only in this browser and are not published.
      </p>
      <p className="mt-3 text-sm text-muted">
        Your demo drafts: <span className="font-semibold text-text">{readResult?.status === "success" ? drafts.length : "—"}</span>
      </p>
      {feedback && (
        <p role={feedback.error ? "alert" : "status"} className="mt-4 rounded-lg border border-border bg-surface p-3 text-sm text-text">
          {feedback.message}
        </p>
      )}
      <div className="mt-4 overflow-hidden rounded-xl border border-border">
        {readResult === null ? (
          <p role="status" className="p-5 text-sm text-muted">Loading your demo drafts...</p>
        ) : readResult.status === "error" ? (
          <div className="p-6 text-center">
            <h3 className="font-semibold text-text">{readResult.reason === "corrupt-data" ? "Saved demo drafts could not be read" : "Browser draft storage is unavailable"}</h3>
            <p role="alert" className="mt-2 text-sm text-muted">
              {readResult.reason === "corrupt-data"
                ? "The saved draft data in this browser is invalid. It has not been changed."
                : "Your saved demo drafts could not be accessed. Try again when browser storage is available."}
            </p>
            <button type="button" onClick={refreshDrafts} className="mt-4 rounded-md border border-border px-4 py-2 font-medium text-text hover:bg-background">Try again</button>
          </div>
        ) : drafts.length === 0 ? (
          <p className="p-6 text-center text-sm text-muted">No demo drafts saved yet.</p>
        ) : drafts.map((draft) => (
          <article key={draft.id} className="space-y-3 border-b border-border p-4 last:border-b-0">
            <span className="inline-flex rounded-full bg-background px-3 py-1 text-xs text-muted">Draft · Browser only</span>
            <h3 className="break-words font-semibold text-text">{draft.values.title.trim() ? draft.values.title : "Untitled draft"}</h3>
            <p className="text-xs text-muted">Created: <time dateTime={draft.createdAt}>{draft.createdAt.slice(0, 10)}</time></p>
            <dl className="grid gap-3 text-sm sm:grid-cols-2">
              {fieldLabels.map(([field, label]) => (
                <div key={field} className="min-w-0">
                  <dt className="text-muted">{label}</dt>
                  <dd className="whitespace-pre-wrap break-words text-text">{draft.values[field].trim() ? draft.values[field] : "Not entered"}</dd>
                </div>
              ))}
            </dl>
            {draft.photoName && <p className="break-words text-xs text-muted">Selected photo: {draft.photoName}</p>}
            <Link href={`/vendor/listings/drafts/${encodeURIComponent(draft.id)}/edit`}
              className="mr-3 inline-flex rounded-md border border-border px-3 py-2 text-sm font-medium text-primary hover:bg-background">
              Continue editing
            </Link>
            <button type="button" onClick={() => handleRemove(draft.id, draft.values.title.trim() || "Untitled draft")}
              disabled={removingIds.includes(draft.id)} aria-busy={removingIds.includes(draft.id)}
              className="rounded-md border border-red-200 px-3 py-2 text-sm font-medium text-red-700 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60">
              {removingIds.includes(draft.id) ? "Removing..." : "Remove"}
            </button>
          </article>
        ))}
      </div>
    </section>
  );
}
