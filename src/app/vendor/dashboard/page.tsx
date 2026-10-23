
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

      <main className="vendor-workspace">
        <div className="vendor-workspace-container">
        <header className="vendor-workspace-intro">
          <div>
            <p className="vendor-eyebrow">Vendor workspace</p>
            <h1>Vendor dashboard</h1>
            <p>Prepare your materials and manage your work in this browser.</p>
          </div>
          <Link href="/vendor/listings/new" className="vendor-action vendor-action-primary">
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><path d="M12 5v14M5 12h14" /></svg>
            Create listing
          </Link>
        </header>
        <p className="vendor-browser-note">
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><rect x="3" y="4" width="18" height="14" rx="2" /><path d="M8 21h8M12 18v3" /></svg>
          Browser-only prototype · Drafts and demo listings are saved locally, not published to the public marketplace.
        </p>
        <section aria-label="Shop verification status" className="vendor-verification-note">
          <span className="vendor-workspace-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="m12 3 8 3v6c0 4-4 7-8 9-4-2-8-5-8-9V6l8-3Z" /><path d="M12 8v5M12 16h.01" /></svg></span>
          <div><h2>Verification not connected</h2><p>Government-ID verification requires manual review before real publication. This prototype does not represent a real verification check or an ID submission.</p></div>
          <span className="vendor-status-badge">Not verified · Prototype</span>
        </section>

        <VendorDraftsSection />

        <section className="vendor-workspace-section" aria-labelledby="demo-listings-title">
          <div className="vendor-section-heading">
            <div>
              <p className="vendor-eyebrow">Saved materials</p>
              <h2 id="demo-listings-title" className="vendor-section-title">Your demo listings <span className="vendor-count">{readResult?.status === "success" ? listings.length : "—"}</span></h2>
              <p className="mt-1 text-sm text-muted">
                Listings created here are stored only in this browser and are not published to the public marketplace.
              </p>
            </div>

            <Link
              href="/vendor/listings/new"
              className="vendor-action vendor-action-secondary"
            >
              Add a material
            </Link>
          </div>

          {removalFeedback && (
            <p
              role={removalFeedback.error ? "alert" : "status"}
              className="vendor-feedback mt-4"
            >
              {removalFeedback.message}
            </p>
          )}

          <div className="vendor-records-panel">
            {readResult === null ? (
              <p role="status" className="vendor-state-panel">
                Loading your demo listings...
              </p>
            ) : readResult.status === "error" ? (
              <div className="vendor-state-panel">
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
                  className="vendor-action vendor-action-secondary mt-4"
                >
                  Try again
                </button>
              </div>
            ) : listings.length === 0 ? (
              <div className="vendor-state-panel">
                <h3 className="font-semibold text-text">
                  No demo listings created yet
                </h3>
                <p className="mt-2 text-sm text-muted">
                  Create a listing to see it appear here.
                </p>
                <Link
                  href="/vendor/listings/new"
                  className="vendor-action vendor-action-primary mt-4"
                >
                  Create your first listing
                </Link>
              </div>
            ) : (
              listings.map((listing) => (
                <article
                  key={listing.id}
                  className="vendor-listing-record"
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
                      <svg aria-hidden="true" className="vendor-inline-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Z" /><circle cx="12" cy="10" r="2" /></svg> {listing.location}
                    </p>
                    {listing.photoName && (
                      <p className="mt-1 break-words text-xs text-muted">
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
                      className="vendor-action vendor-action-remove"
                    >
                      {removingIds.includes(listing.id) ? "Removing..." : "Remove"}
                    </button>
                  </div>
                </article>
              ))
            )}
          </div>
        </section>

        <aside className="vendor-context-panel" aria-label="Unconnected workspace information">
          <div><p className="vendor-eyebrow">Orders</p><h2>Not connected</h2><p>Operational order data is not available in this prototype.</p></div>
          <div><p className="vendor-eyebrow">Example shop location</p><h2>Lagos, Nigeria</h2><p>Example location; shop profile is not connected.</p></div>
        </aside>
        <section className="vendor-examples-section">
          <h2 className="text-xl font-bold text-text">
            Example marketplace listings
          </h2>
          <p className="mt-1 text-sm text-muted">
            These are illustrative examples, not listings owned by your shop.
          </p>

          <div className="vendor-example-grid">
            {sampleListings.map((listing) => (
              <div
                key={listing.title}
                className="vendor-example-card"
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

        <section className="vendor-safety-panel">
          <h2 className="font-semibold text-text">Selling safely</h2>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-6 text-muted">
            <li>Keep your listing descriptions and prices accurate.</li>
            <li>Agree on collection and delivery details with the buyer.</li>
            <li>ScrapMart&apos;s MVP uses pay-on-delivery.</li>
            <li>Never claim verification until it has actually been completed.</li>
          </ul>
        </section>
        </div>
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
    <section aria-labelledby="demo-drafts-title" className="vendor-workspace-section vendor-drafts-section">
      <p className="vendor-eyebrow">Continue your work</p>
      <h2 id="demo-drafts-title" className="vendor-section-title">Browser-demo drafts</h2>
      <p className="mt-1 text-sm text-muted">
        Drafts are saved only in this browser and are not published.
      </p>
      <p className="mt-3 text-sm text-muted">
        Your demo drafts: <span className="vendor-count">{readResult?.status === "success" ? drafts.length : "—"}</span>
      </p>
      {feedback && (
        <p role={feedback.error ? "alert" : "status"} className="vendor-feedback mt-4">
          {feedback.message}
        </p>
      )}
      <div className="vendor-records-panel">
        {readResult === null ? (
          <p role="status" className="p-5 text-sm text-muted">Loading your demo drafts...</p>
        ) : readResult.status === "error" ? (
          <div className="vendor-state-panel">
            <h3 className="font-semibold text-text">{readResult.reason === "corrupt-data" ? "Saved demo drafts could not be read" : "Browser draft storage is unavailable"}</h3>
            <p role="alert" className="mt-2 text-sm text-muted">
              {readResult.reason === "corrupt-data"
                ? "The saved draft data in this browser is invalid. It has not been changed."
                : "Your saved demo drafts could not be accessed. Try again when browser storage is available."}
            </p>
            <button type="button" onClick={refreshDrafts} className="vendor-action vendor-action-secondary mt-4">Try again</button>
          </div>
        ) : drafts.length === 0 ? (
          <p className="vendor-state-panel text-sm text-muted">No demo drafts saved yet.</p>
        ) : drafts.map((draft) => (
          <article key={draft.id} className="vendor-draft-record space-y-3">
            <span className="vendor-status-badge">Draft · Browser only</span>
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
              className="vendor-action vendor-action-secondary mr-3">
              Continue editing
            </Link>
            <button type="button" onClick={() => handleRemove(draft.id, draft.values.title.trim() || "Untitled draft")}
              disabled={removingIds.includes(draft.id)} aria-busy={removingIds.includes(draft.id)}
              className="vendor-action vendor-action-remove">
              {removingIds.includes(draft.id) ? "Removing..." : "Remove"}
            </button>
          </article>
        ))}
      </div>
    </section>
  );
}
