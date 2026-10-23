"use client";

import { useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from "react";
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
  initialValues?: VendorListingFormValues;
  submissionFeedback?: ReactNode;
  onValuesChange?(): void;
} & (
  | {
      mode?: "create";
      onSubmit(values: ValidatedVendorDemoListingInput, photo: File | null): Promise<void>;
      onSaveDraft(values: VendorListingFormValues, photo: File | null): Promise<void>;
    }
  | {
      mode: "draft-edit";
      savedPhotoName: string;
      onSaveDraft(values: VendorListingFormValues): Promise<void>;
    }
);

export function VendorListingForm(props: VendorListingFormProps) {
  const { initialValues } = props;
  const isDraftEdit = props.mode === "draft-edit";
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const photoName = photoFile?.name ?? "";
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [saveIntent, setSaveIntent] = useState<"complete" | "draft">("complete");
  const submissionInProgress = useRef(false);
  const formRef = useRef<HTMLFormElement>(null);
  const feedbackId = useId();
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<keyof VendorListingFormValues, string>>>({});
  const [focusRequest, setFocusRequest] = useState<{ field: string } | null>(null);

  useEffect(() => {
    if (!focusRequest) return;
    const control = formRef.current?.elements.namedItem(focusRequest.field);
    if (control && "focus" in control && typeof control.focus === "function") control.focus();
  }, [focusRequest]);

  function handleValuesChange(event: FormEvent<HTMLFormElement>) {
    props.onValuesChange?.();
    const field = (event.target as HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement).name as keyof VendorListingFormValues;
    setFieldErrors((current) => {
      if (!current[field]) return current;
      const next = { ...current };
      delete next[field];
      return next;
    });
  }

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
    submissionInProgress.current = true;
    setIsSaving(true);
    setErrorMessage("");
    setFieldErrors({});
    try {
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
      const isDraft = isDraftEdit || submitter?.getAttribute("data-save-intent") === "draft";
      const draftResult = isDraft ? vendorDemoDraftValuesSchema.safeParse(values) : null;
      const completeResult = isDraft ? null : vendorDemoCreateSchema.safeParse(values);
      const result = draftResult ?? completeResult!;
      if (!result.success) {
        const errors: Partial<Record<keyof VendorListingFormValues, string>> = {};
        let firstField: string | undefined;
        for (const issue of result.error.issues) {
          const field = issue.path[0] as keyof VendorListingFormValues;
          if (field in values) {
            errors[field] ??= issue.message;
            firstField ??= field;
          }
        }
        setFieldErrors(errors);
        if (firstField) setFocusRequest({ field: firstField });
        else setErrorMessage(result.error.issues[0].message);
        return;
      }

      setSaveIntent(isDraft ? "draft" : "complete");
      if (draftResult?.success) {
        if (props.mode === "draft-edit") await props.onSaveDraft(draftResult.data);
        else await props.onSaveDraft(draftResult.data, photoFile);
      } else if (completeResult?.success && props.mode !== "draft-edit") {
        await props.onSubmit(completeResult.data, photoFile);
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
      ref={formRef}
      onSubmit={handleSubmit}
      onChange={handleValuesChange}
      aria-busy={isSaving}
      noValidate={isDraftEdit || undefined}
      className="vendor-listing-form"
    >
      <p className="vendor-form-introduction">{isDraftEdit
        ? "Incomplete work is welcome. Field markers relate to a complete demo listing; they do not prevent saving this draft."
        : "Fields marked * are needed for Save demo listing. Save draft can preserve incomplete work."}</p>
      <fieldset className="vendor-form-section">
        <legend><span>01</span> Listing information</legend>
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
          aria-invalid={fieldErrors.vendorName ? true : undefined}
          aria-describedby={fieldErrors.vendorName ? `${feedbackId}-vendorName-error` : undefined}
          defaultValue={initialValues?.vendorName}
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
          aria-invalid={fieldErrors.title ? true : undefined}
          aria-describedby={fieldErrors.title ? `${feedbackId}-title-error` : undefined}
          defaultValue={initialValues?.title}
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
            aria-invalid={fieldErrors.category ? true : undefined}
            aria-describedby={fieldErrors.category ? `${feedbackId}-category-error` : undefined}
            required
            defaultValue={initialValues?.category ?? ""}
            className="w-full rounded-md border border-border bg-background px-3 py-3 text-text outline-none focus:ring-2 focus:ring-primary"
          >
            <option value="" disabled={!isDraftEdit}>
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
            aria-invalid={fieldErrors.condition ? true : undefined}
            aria-describedby={fieldErrors.condition ? `${feedbackId}-condition-error` : undefined}
            required
            defaultValue={initialValues?.condition ?? ""}
            className="w-full rounded-md border border-border bg-background px-3 py-3 text-text outline-none focus:ring-2 focus:ring-primary"
          >
            <option value="" disabled={!isDraftEdit}>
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
          aria-invalid={fieldErrors.description ? true : undefined}
          aria-describedby={fieldErrors.description ? `${feedbackId}-description-error` : undefined}
          defaultValue={initialValues?.description}
          required
          minLength={10}
          maxLength={2000}
          rows={4}
          placeholder="Describe the material, quality, and any important details."
          className="w-full rounded-md border border-border bg-background px-3 py-3 text-text outline-none focus:ring-2 focus:ring-primary"
        />
      </div>

      </fieldset>
      <fieldset className="vendor-form-section">
        <legend><span>02</span> Price &amp; quantity</legend>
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
            aria-invalid={fieldErrors.price ? true : undefined}
            aria-describedby={fieldErrors.price ? `${feedbackId}-price-error` : undefined}
            defaultValue={initialValues?.price}
            type={isDraftEdit ? "text" : "number"}
            inputMode={isDraftEdit ? "decimal" : undefined}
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
            aria-invalid={fieldErrors.unit ? true : undefined}
            aria-describedby={fieldErrors.unit ? `${feedbackId}-unit-error` : undefined}
            required
            defaultValue={initialValues?.unit ?? "kg"}
            className="w-full rounded-md border border-border bg-background px-3 py-3 text-text outline-none focus:ring-2 focus:ring-primary"
          >
            {isDraftEdit && <option value="">Not entered</option>}
            {VENDOR_DEMO_UNITS.map((value) => (
              <option key={value} value={value}>
                {VENDOR_DEMO_OPTION_LABELS[value] ?? value}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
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
            aria-invalid={fieldErrors.quantity ? true : undefined}
            aria-describedby={fieldErrors.quantity ? `${feedbackId}-quantity-error` : undefined}
            defaultValue={initialValues?.quantity}
            type={isDraftEdit ? "text" : "number"}
            inputMode={isDraftEdit ? "decimal" : undefined}
            required
            min="0.01"
            step="any"
            placeholder="e.g. 250"
            className="w-full rounded-md border border-border bg-background px-3 py-3 text-text outline-none focus:ring-2 focus:ring-primary"
          />
        </div>

      </div>
      </fieldset>
      <fieldset className="vendor-form-section">
        <legend><span>03</span> Location</legend>
      <div>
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
            aria-invalid={fieldErrors.location ? true : undefined}
            aria-describedby={fieldErrors.location ? `${feedbackId}-location-error` : undefined}
            defaultValue={initialValues?.location}
            required
            minLength={2}
            maxLength={150}
            placeholder="e.g. Ikeja, Lagos"
            className="w-full rounded-md border border-border bg-background px-3 py-3 text-text outline-none focus:ring-2 focus:ring-primary"
          />
        </div>
      </div>

      </fieldset>
      <fieldset className="vendor-form-section vendor-photo-section">
        <legend><span>04</span> Material photo</legend>
      {props.mode === "draft-edit" ? (
        <div className="rounded-lg border border-border bg-background p-4 text-sm text-muted">
          {props.savedPhotoName ? (
            <><p className="break-words">Saved photo: {props.savedPhotoName}</p><p className="mt-1">Photos are retained unchanged while editing this draft.</p></>
          ) : (
            <><p>No saved photo.</p><p className="mt-1">Adding photos while editing is not available yet.</p></>
          )}
        </div>
      ) : (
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
      )}

      </fieldset>
      <fieldset className="vendor-form-section vendor-save-section">
        <legend><span>05</span> Save your work</legend>
      <div className="vendor-payment-note">
        <p className="text-sm font-semibold text-text">Payment policy</p>
        <p className="mt-1 text-sm leading-6 text-muted">
          ScrapMart&apos;s MVP uses pay-on-delivery. Do not request
          advance payment through this listing.
        </p>
      </div>

      <p className="text-xs leading-5 text-muted">
        {isDraftEdit ? "Draft fields may be incomplete. Changes are saved only in this browser and are not published." : "* Required for Save demo listing. Drafts may be incomplete. All work is saved only in this browser and is not published."}
      </p>

      {!isDraftEdit && <p className="text-xs leading-5 text-muted">
        A draft can be incomplete and is saved only in this browser. You can continue editing from the vendor dashboard.
      </p>}

      <div className="space-y-3">
        {(errorMessage || Object.keys(fieldErrors).length > 0) && (
          <div role="alert" className="vendor-feedback vendor-feedback-error">
            {errorMessage && <p>{errorMessage}</p>}
            {Object.entries(fieldErrors).map(([field, message]) => (
              <p key={field} id={`${feedbackId}-${field}-error`}>{message}</p>
            ))}
          </div>
        )}
        {props.submissionFeedback}
      </div>

      <div className="vendor-submit-actions">
      {isDraftEdit ? (
        <button type="submit" formNoValidate disabled={isSaving}
          className="vendor-action vendor-action-primary">
          {isSaving ? "Saving draft changes..." : "Save draft changes"}
        </button>
      ) : (
        <>
          <button
            type="submit"
            disabled={isSaving}
            className="vendor-action vendor-action-primary"
          >
            {isSaving && saveIntent === "complete" ? "Saving listing..." : "Save demo listing"}
          </button>
          <button
            type="submit"
            formNoValidate
            data-save-intent="draft"
            disabled={isSaving}
            className="vendor-action vendor-action-secondary"
          >
            {isSaving && saveIntent === "draft" ? "Saving draft..." : "Save draft"}
          </button>
        </>
      )}
      </div>
      </fieldset>
    </form>
  );
}
