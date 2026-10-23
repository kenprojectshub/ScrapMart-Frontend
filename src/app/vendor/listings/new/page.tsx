
"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { VendorListingForm } from "@/components/forms/vendor-listing-form";
import { vendorDemoDraftValuesSchema, type VendorListingFormValues, type ValidatedVendorDemoListingInput } from "@/lib/validations/vendor-listing";
import { SiteHeader } from "@/components/layout/site-header";
import { saveVendorDemoDraft } from "@/lib/data/vendor-drafts";
import { saveVendorDemoListing } from "@/lib/data/vendor-listings";
import {
  deleteVendorDemoPhoto,
  saveVendorDemoPhoto,
} from "@/lib/data/vendor-listing-photos";

export default function NewVendorListingPage() {
  const [submitted, setSubmitted] = useState<"complete" | "draft" | null>(null);
  const successHeading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (submitted) successHeading.current?.focus();
  }, [submitted]);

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
      setSubmitted("complete");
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

  async function handleSaveDraft(values: VendorListingFormValues, photo: File | null): Promise<void> {
    const result = vendorDemoDraftValuesSchema.safeParse(values);
    if (!result.success) throw new Error(result.error.issues[0].message);
    let draftId: string | undefined;
    let photoCommitted = false;
    let metadataCommitted = false;
    try {
      draftId = `draft-${crypto.randomUUID()}`;
      if (photo) {
        await saveVendorDemoPhoto(draftId, photo);
        photoCommitted = true;
      }
      saveVendorDemoDraft({
        schemaVersion: 1,
        status: "draft",
        id: draftId,
        createdAt: new Date().toISOString(),
        values: result.data,
        photoName: photo?.name ?? "",
      });
      metadataCommitted = true;
      setSubmitted("draft");
    } catch {
      if (metadataCommitted) throw new Error("The demo draft was saved, but the view could not update. Please check your dashboard.");
      if (photoCommitted && draftId) {
        try {
          await deleteVendorDemoPhoto(draftId);
        } catch {
          throw new Error("The draft could not be saved, and its photo could not be cleaned up. A photo may remain in browser storage.");
        }
        throw new Error("The draft could not be saved. Its photo was cleaned up. Please try again.");
      }
      throw new Error(draftId && photo
        ? "The photo could not be saved in this browser. The draft was not saved. Please try again."
        : "The draft could not be saved in this browser. Please try again.");
    }
  }

  return (
    <>
      <SiteHeader />

      <main className="vendor-workspace vendor-authoring-page">
        <div className="vendor-authoring-container">
        <Link
          href="/vendor/dashboard"
          className="vendor-back-link"
        >
          ← Back to dashboard
        </Link>

        <div className="mt-5">
          <p className="vendor-eyebrow">VENDOR WORKSPACE</p>
          <h1 className="vendor-page-title">
            Create a scrap listing
          </h1>
          <p className="mt-2 leading-6 text-muted">
            Prepare your material information. Drafts and demo listings are saved only in this browser and are not published.
          </p>
        </div>

        {submitted ? (
          <section
            className="vendor-state-panel vendor-editor-state"
          >
            <span className="vendor-workspace-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><circle cx="12" cy="12" r="9" /><path d="m8 12 3 3 5-6" /></svg></span>
            <h2 ref={successHeading} tabIndex={-1} aria-describedby="vendor-listing-success-message" className="mt-3 text-xl font-bold text-text">
              {submitted === "draft" ? "Demo draft saved" : "Demo listing saved"}
            </h2>
            <p id="vendor-listing-success-message" className="mt-2 leading-6 text-muted">
              {submitted === "draft" ? (
                <>Your draft has been saved only in this browser. It has not been published to the public marketplace. You can continue editing this draft from the vendor dashboard.</>
              ) : (
                <>Your listing has been saved in this browser for demonstration.
                It has not been uploaded to the ScrapMart backend or published
                to the public marketplace.</>
              )}
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => {
                  setSubmitted(null);
                }}
                className="vendor-action vendor-action-primary"
              >
                Create another listing
              </button>
              <Link
                href="/vendor/dashboard"
                className="vendor-action vendor-action-secondary"
              >
                View dashboard
              </Link>
            </div>
          </section>
        ) : (
          <VendorListingForm onSubmit={handleCreate} onSaveDraft={handleSaveDraft} />
        )}
        </div>
      </main>
    </>
  );
}
