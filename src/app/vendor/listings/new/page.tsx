
"use client";

import Link from "next/link";
import { useState } from "react";
import { VendorListingForm } from "@/components/forms/vendor-listing-form";
import type { ValidatedVendorDemoListingInput } from "@/lib/validations/vendor-listing";
import { SiteHeader } from "@/components/layout/site-header";
import { saveVendorDemoListing } from "@/lib/data/vendor-listings";
import {
  deleteVendorDemoPhoto,
  saveVendorDemoPhoto,
} from "@/lib/data/vendor-listing-photos";

export default function NewVendorListingPage() {
  const [submitted, setSubmitted] = useState(false);

  async function handleCreate(values: ValidatedVendorDemoListingInput, photo: File | null): Promise<void> {
    let listingId: string | undefined;
    let photoCommitted = false;
    let metadataCommitted = false;

    try {
      listingId = crypto.randomUUID();
      if (photo) {
        await saveVendorDemoPhoto(listingId, photo);
        photoCommitted = true;
      }
      saveVendorDemoListing({
        id: listingId,
        ...values,
        photoName: photo?.name ?? "",
        createdAt: new Date().toISOString(),
      });
      metadataCommitted = true;
      setSubmitted(true);
    } catch {
      if (metadataCommitted) {
        throw new Error("The demo listing was saved, but the view could not update. Please check your dashboard.");
      }
      if (photoCommitted && listingId) {
        try {
          await deleteVendorDemoPhoto(listingId);
        } catch {
          throw new Error("The listing could not be saved, and its photo could not be cleaned up. A photo may remain in browser storage.");
        }
        throw new Error("The listing could not be saved. Its photo was cleaned up. Please try again.");
      }
      throw new Error(
        !listingId
          ? "The listing could not be saved in this browser. Please try again."
          : photo
            ? "The photo could not be saved in this browser. The listing was not saved. Please try again."
            : "The listing could not be saved in this browser. Please try again.",
      );
    }
  }

  return (
    <>
      <SiteHeader />

      <main className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
        <Link
          href="/vendor/dashboard"
          className="text-sm font-medium text-primary hover:underline"
        >
          ← Back to dashboard
        </Link>

        <div className="mt-5">
          <p className="text-sm font-medium text-primary">VENDOR WORKSPACE</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-text">
            Create a scrap listing
          </h1>
          <p className="mt-2 leading-6 text-muted">
            Give buyers the information they need to understand your material
            and contact you.
          </p>
        </div>

        {submitted ? (
          <section
            aria-live="polite"
            className="mt-8 rounded-xl border border-border bg-surface p-6"
          >
            <div className="text-3xl" aria-hidden="true">
              ✓
            </div>
            <h2 className="mt-3 text-xl font-bold text-text">
              Demo listing saved
            </h2>
            <p className="mt-2 leading-6 text-muted">
              Your listing has been saved in this browser for demonstration.
              It has not been uploaded to the ScrapMart backend or published
              to the public marketplace.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => {
                  setSubmitted(false);
                }}
                className="rounded-md bg-primary px-4 py-2 font-medium text-white transition-colors hover:bg-primary-hover"
              >
                Create another listing
              </button>
              <Link
                href="/vendor/dashboard"
                className="inline-flex items-center rounded-md border border-border px-4 py-2 font-medium text-text hover:bg-background"
              >
                View dashboard
              </Link>
            </div>
          </section>
        ) : (
          <VendorListingForm onSubmit={handleCreate} />
        )}
      </main>
    </>
  );
}
