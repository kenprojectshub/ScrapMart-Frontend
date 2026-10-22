"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  VENDOR_DEMO_CATEGORIES,
  VENDOR_DEMO_CONDITIONS,
  VENDOR_DEMO_UNITS,
  VENDOR_DEMO_OPTION_LABELS,
  vendorDemoCreateSchema,
  vendorDemoDraftValuesSchema,
  getVendorDemoPhotoError,
  type VendorListingFormValues,
  type ValidatedVendorDemoListingInput,
} from "@/lib/validations/vendor-listing";

type VendorListingFormProps = {
  onSubmit(values: ValidatedVendorDemoListingInput, photo: File | null): Promise<void>;
  onSaveDraft(values: VendorListingFormValues, photo: File | null): Promise<void>;
};

export function VendorListingForm({ onSubmit, onSaveDraft }: VendorListingFormProps) {
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const photoName = photoFile?.name ?? "";
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [saveIntent, setSaveIntent] = useState<"complete" | "draft">("complete");
  const submissionInProgress = useRef(false);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  function handlePhotoChange(file: File | undefined) {
    if (submissionInProgress.current) return;
    setErrorMessage("");
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(null);
    setPhotoFile(null);
    if (!file) return;

    const error = getVendorDemoPhotoError(file);
    if (error) {
      setErrorMessage(error);
      return;
    }
    setPhotoFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submissionInProgress.current) return;
    setErrorMessage("");

    const formData = new FormData(event.currentTarget);
    const values: VendorListingFormValues = {
      vendorName: String(formData.get("vendorName") ?? ""),
      title: String(formData.get("title") ?? ""),
      category: String(formData.get("category") ?? ""),
      condition: String(formData.get("condition") ?? ""),
      description: String(formData.get("description") ?? ""),
      price: String(formData.get("price") ?? ""),
      unit: String(formData.get("unit") ?? ""),
      quantity: String(formData.get("quantity") ?? ""),
      location: String(formData.get("location") ?? ""),
    };
    const submitter = (event.nativeEvent as SubmitEvent).submitter;
    const isDraft = submitter?.getAttribute("data-save-intent") === "draft";
    const draftResult = isDraft ? vendorDemoDraftValuesSchema.safeParse(values) : null;
    const completeResult = isDraft ? null : vendorDemoCreateSchema.safeParse(values);
    const result = draftResult ?? completeResult!;
    if (!result.success) {
      setErrorMessage(result.error.issues[0].message);
      return;
    }

    submissionInProgress.current = true;
    setSaveIntent(isDraft ? "draft" : "complete");
    setIsSaving(true);
    try {
      if (draftResult?.success) {
        await onSaveDraft(draftResult.data, photoFile);
      } else if (completeResult?.success) {
        await onSubmit(completeResult.data, photoFile);
      }
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "The listing could not be saved in this browser. Please try again.");
    } finally {
      submissionInProgress.current = false;
      setIsSaving(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="mt-8 space-y-6 rounded-xl border border-border bg-surface p-5 sm:p-7"
    >
      <div>
        <label
          htmlFor="vendorName"
          className="mb-2 block text-sm font-semibold text-text"
        >
          Shop / vendor name *
        </label>
        <input
          id="vendorName"
          name="vendorName"
          required
          minLength={2}
          maxLength={100}
          placeholder="e.g. Lagos Metal Hub"
          className="w-full rounded-md border border-border bg-background px-3 py-3 text-text outline-none focus:ring-2 focus:ring-primary"
        />
        <p className="mt-1 text-xs text-muted">
          Enter the name buyers should see on this listing.
        </p>
      </div>

      <div>
        <label
          htmlFor="title"
          className="mb-2 block text-sm font-semibold text-text"
        >
          Listing title *
        </label>
        <input
          id="title"
          name="title"
          required
          minLength={3}
          maxLength={100}
          placeholder="e.g. Clean aluminium scrap"
          className="w-full rounded-md border border-border bg-background px-3 py-3 text-text outline-none focus:ring-2 focus:ring-primary"
        />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label
            htmlFor="category"
            className="mb-2 block text-sm font-semibold text-text"
          >
            Category *
          </label>
          <select
            id="category"
            name="category"
            required
            defaultValue=""
            className="w-full rounded-md border border-border bg-background px-3 py-3 text-text outline-none focus:ring-2 focus:ring-primary"
          >
            <option value="" disabled>
              Select a category
            </option>
            {VENDOR_DEMO_CATEGORIES.map((value) => (
              <option key={value} value={value}>
                {VENDOR_DEMO_OPTION_LABELS[value] ?? value}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="condition"
            className="mb-2 block text-sm font-semibold text-text"
          >
            Condition *
          </label>
          <select
            id="condition"
            name="condition"
            required
            defaultValue=""
            className="w-full rounded-md border border-border bg-background px-3 py-3 text-text outline-none focus:ring-2 focus:ring-primary"
          >
            <option value="" disabled>
              Select condition
            </option>
            {VENDOR_DEMO_CONDITIONS.map((value) => (
              <option key={value} value={value}>
                {value}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label
          htmlFor="description"
          className="mb-2 block text-sm font-semibold text-text"
        >
          Description *
        </label>
        <textarea
          id="description"
          name="description"
          required
          minLength={10}
          maxLength={2000}
          rows={4}
          placeholder="Describe the material, quality, and any important details."
          className="w-full rounded-md border border-border bg-background px-3 py-3 text-text outline-none focus:ring-2 focus:ring-primary"
        />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label
            htmlFor="price"
            className="mb-2 block text-sm font-semibold text-text"
          >
            Price in naira (₦) *
          </label>
          <input
            id="price"
            name="price"
            type="number"
            required
            min="0.01"
            step="0.01"
            placeholder="3200"
            className="w-full rounded-md border border-border bg-background px-3 py-3 text-text outline-none focus:ring-2 focus:ring-primary"
          />
        </div>

        <div>
          <label
            htmlFor="unit"
            className="mb-2 block text-sm font-semibold text-text"
          >
            Price unit *
          </label>
          <select
            id="unit"
            name="unit"
            required
            defaultValue="kg"
            className="w-full rounded-md border border-border bg-background px-3 py-3 text-text outline-none focus:ring-2 focus:ring-primary"
          >
            {VENDOR_DEMO_UNITS.map((value) => (
              <option key={value} value={value}>
                {VENDOR_DEMO_OPTION_LABELS[value] ?? value}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label
            htmlFor="quantity"
            className="mb-2 block text-sm font-semibold text-text"
          >
            Available quantity *
          </label>
          <input
            id="quantity"
            name="quantity"
            type="number"
            required
            min="0.01"
            step="any"
            placeholder="e.g. 250"
            className="w-full rounded-md border border-border bg-background px-3 py-3 text-text outline-none focus:ring-2 focus:ring-primary"
          />
        </div>

        <div>
          <label
            htmlFor="location"
            className="mb-2 block text-sm font-semibold text-text"
          >
            Shop location *
          </label>
          <input
            id="location"
            name="location"
            required
            minLength={2}
            maxLength={150}
            placeholder="e.g. Ikeja, Lagos"
            className="w-full rounded-md border border-border bg-background px-3 py-3 text-text outline-none focus:ring-2 focus:ring-primary"
          />
        </div>
      </div>

      <div>
        <label
          htmlFor="photo"
          className="mb-2 block text-sm font-semibold text-text"
        >
          Material photo (optional)
        </label>
        <input
          id="photo"
          name="photo"
          type="file"
          accept="image/*"
          onChange={(event) =>
            handlePhotoChange(event.currentTarget.files?.[0])
          }
          className="block w-full rounded-md border border-border bg-background px-3 py-3 text-sm text-text file:mr-4 file:rounded-md file:border-0 file:bg-primary file:px-3 file:py-2 file:font-medium file:text-white"
        />

        {previewUrl && (
          <div className="mt-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={previewUrl}
              alt="Preview of the selected scrap material"
              className="max-h-64 w-full rounded-lg border border-border object-contain"
            />
          </div>
        )}

        <p className="mt-2 text-xs text-muted">
          {photoName
            ? `Selected file: ${photoName}`
            : "Choose an image up to 5 MB. The image is stored in this browser for the prototype."}
        </p>
      </div>

      {errorMessage && (
        <p
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
        >
          {errorMessage}
        </p>
      )}

      <div className="rounded-lg border border-border bg-background p-4">
        <p className="text-sm font-semibold text-text">Payment policy</p>
        <p className="mt-1 text-sm leading-6 text-muted">
          ScrapMart&apos;s MVP uses pay-on-delivery. Do not request
          advance payment through this listing.
        </p>
      </div>

      <p className="text-xs leading-5 text-muted">
        * Required fields. Listings are saved only in this browser
        until backend integration is implemented.
      </p>

      <p className="text-xs leading-5 text-muted">
        A draft can be incomplete and is saved only in this browser. Draft editing is not available yet.
      </p>

      <button
        type="submit"
        disabled={isSaving}
        className="inline-flex w-full items-center justify-center rounded-md bg-primary px-5 py-3 font-semibold text-white transition-colors hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
      >
        {isSaving && saveIntent === "complete" ? "Saving listing..." : "Save demo listing"}
      </button>
      <button
        type="submit"
        formNoValidate
        data-save-intent="draft"
        disabled={isSaving}
        className="inline-flex w-full items-center justify-center rounded-md border border-border px-5 py-3 font-semibold text-text hover:bg-background disabled:cursor-not-allowed disabled:opacity-60 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
      >
        {isSaving && saveIntent === "draft" ? "Saving draft..." : "Save draft"}
      </button>
    </form>
  );
}
