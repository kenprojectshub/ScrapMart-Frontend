"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { SiteHeader } from "@/components/layout/site-header";
import { VendorListingForm } from "@/components/forms/vendor-listing-form";
import {
  getVendorDemoDraft,
  updateVendorDemoDraft,
  type VendorDemoDraft,
  type VendorDemoDraftLookupResult,
} from "@/lib/data/vendor-drafts";
import type { VendorListingFormValues } from "@/lib/validations/vendor-listing";

export default function EditVendorDraftPage() {
  const { id } = useParams<{ id: string }>();
  return <DraftEditor key={id} id={id} />;
}

function DraftEditor({ id }: { id: string }) {
  const [lookup, setLookup] = useState<VendorDemoDraftLookupResult | null>(null);
  const baseline = useRef<VendorDemoDraft | null>(null);
  const [formGeneration, setFormGeneration] = useState(0);
  const [saveState, setSaveState] = useState<"idle" | "saved" | "conflict">("idle");

  const loadDraft = useCallback(() => {
    const result = getVendorDemoDraft(id);
    baseline.current = result.status === "found" ? result.draft : null;
    setLookup(result);
    setFormGeneration((current) => current + 1);
    setSaveState("idle");
  }, [id]);

  useEffect(() => {
    let active = true;
    queueMicrotask(() => {
      if (active) loadDraft();
    });
    return () => { active = false; };
  }, [loadDraft]);

  async function handleSave(values: VendorListingFormValues): Promise<void> {
    setSaveState("idle");
    if (!baseline.current) throw new Error("This draft is unavailable. Your entered values have not been saved.");
    const result = updateVendorDemoDraft(id, values, baseline.current);
    if (result.status === "updated") {
      baseline.current = result.draft;
      setSaveState("saved");
      return;
    }
    if (result.status === "not-found") {
      throw new Error("This draft no longer exists. Your entered values have not been saved and the draft was not recreated.");
    }
    if (result.status === "conflict") {
      setSaveState("conflict");
      throw new Error("This draft changed elsewhere. Your entered values have not been saved. Reload the saved draft before continuing.");
    }
    const messages = {
      "corrupt-data": "Saved demo drafts could not be read because the data is invalid. Your entered values have not been saved.",
      "storage-unavailable": "Browser draft storage is unavailable. Your entered values have not been saved. Please retry.",
      "invalid-input": "The draft values are invalid. Your entered values have not been saved.",
      "write-failed": "The draft changes could not be saved in this browser. Your entered values are still in the form. Please retry.",
    };
    throw new Error(messages[result.reason]);
  }

  function reloadSavedDraft() {
    if (window.confirm("Discard your current form values and reload the saved draft?")) loadDraft();
  }

  return (
    <>
      <SiteHeader />
      <main className="vendor-workspace vendor-authoring-page">
        <div className="vendor-authoring-container">
        <Link href="/vendor/dashboard" className="vendor-back-link">← Back to dashboard</Link>
        <p className="vendor-eyebrow mt-5">Vendor workspace · Draft editor</p>
        <h1 className="vendor-page-title">Edit browser-demo draft</h1>
        <p className="mt-2 leading-6 text-muted">This draft is saved only in this browser and is not published to the public marketplace. Incomplete values are allowed.</p>
        {lookup === null ? (
          <p role="status" className="vendor-state-panel vendor-editor-state">Loading demo draft…</p>
        ) : lookup.status === "found" ? (
          <VendorListingForm key={formGeneration} mode="draft-edit" initialValues={lookup.draft.values}
            savedPhotoName={lookup.draft.photoName} onSaveDraft={handleSave}
            onValuesChange={() => setSaveState((current) => current === "saved" ? "idle" : current)}
            submissionFeedback={
              <>
                <p role="status" aria-live="polite" aria-atomic="true" className={saveState === "saved" ? "vendor-feedback vendor-feedback-success" : "sr-only"}>
                  {saveState === "saved" ? "Draft changes saved in this browser. Not published." : ""}
                </p>
                {saveState === "conflict" && (
                  <button type="button" onClick={reloadSavedDraft}
                    className="vendor-action vendor-action-secondary">
                    Reload saved draft
                  </button>
                )}
              </>
            } />
        ) : (
          <section className="vendor-state-panel vendor-editor-state">
            <h2 className="text-xl font-semibold text-text">
              {lookup.status === "not-found" ? "Draft not found" : lookup.reason === "corrupt-data" ? "Saved demo drafts could not be read" : "Browser draft storage is unavailable"}
            </h2>
            <p role={lookup.status === "error" ? "alert" : undefined} className="mt-2 text-sm leading-6 text-muted">
              {lookup.status === "not-found"
                ? "This browser-local draft may have been removed or is unavailable in this browser."
                : lookup.reason === "corrupt-data"
                  ? "The saved draft data is invalid. It has not been changed."
                  : "Draft storage could not be accessed. Try again when browser storage is available."}
            </p>
            <button type="button" onClick={loadDraft} className="vendor-action vendor-action-secondary mt-4">Try again</button>
          </section>
        )}
        </div>
      </main>
    </>
  );
}
