import { z } from "zod";
import { vendorDemoDraftValuesSchema, type VendorListingFormValues } from "@/lib/validations/vendor-listing";

// Local prototype records only. No publication or eligibility is represented here.
export type VendorDemoDraft = {
  schemaVersion: 1;
  status: "draft";
  id: string;
  createdAt: string;
  values: VendorListingFormValues;
  photoName: string;
};

export type VendorDemoDraftsReadResult =
  | { status: "success"; drafts: VendorDemoDraft[] }
  | { status: "error"; reason: "corrupt-data" | "storage-unavailable" };

const STORAGE_KEY = "scrapmart-vendor-demo-drafts";
const UPDATE_EVENT = "scrapmart-demo-drafts-updated";
const draftSchema = z.object({
  schemaVersion: z.literal(1),
  status: z.literal("draft"),
  id: z.string().startsWith("draft-").min(7).refine((id) => id.trim() === id),
  createdAt: z.string().datetime(),
  values: vendorDemoDraftValuesSchema,
  photoName: z.string(),
});

function isDraft(value: unknown): value is VendorDemoDraft {
  return draftSchema.safeParse(value).success;
}

export function getVendorDemoDrafts(): VendorDemoDraftsReadResult {
  let stored: string | null;
  try {
    if (typeof window === "undefined") return { status: "error", reason: "storage-unavailable" };
    stored = window.localStorage.getItem(STORAGE_KEY);
  } catch {
    return { status: "error", reason: "storage-unavailable" };
  }

  try {
    const parsed: unknown = stored === null ? [] : JSON.parse(stored);
    if (!Array.isArray(parsed)) throw new Error("Invalid draft collection.");
    const ids = new Set<string>();
    for (const draft of parsed) {
      if (!isDraft(draft) || ids.has(draft.id)) throw new Error("Invalid or duplicate draft.");
      ids.add(draft.id);
    }
    // Validate without replacing, filtering or normalizing persisted records.
    return { status: "success", drafts: parsed };
  } catch {
    return { status: "error", reason: "corrupt-data" };
  }
}

function readDraftsStrict(): VendorDemoDraft[] {
  const result = getVendorDemoDrafts();
  if (result.status === "error") {
    throw new Error(result.reason === "corrupt-data"
      ? "Saved demo drafts contain invalid data."
      : "Browser draft storage is unavailable.");
  }
  return result.drafts;
}

export function hasVendorDemoDraft(id: string): boolean {
  return readDraftsStrict().some((draft) => draft.id === id);
}

function notifyDraftsUpdated(): void {
  try {
    window.dispatchEvent(new Event(UPDATE_EVENT));
  } catch {
    // A committed metadata write must not trigger photo rollback on notification failure.
  }
}

export function saveVendorDemoDraft(draft: VendorDemoDraft): void {
  const drafts = readDraftsStrict();
  if (!isDraft(draft)) throw new Error("Invalid demo draft.");
  if (drafts.some((existing) => existing.id === draft.id)) throw new Error("A demo draft with this ID already exists.");
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify([draft, ...drafts]));
  notifyDraftsUpdated();
}

export function deleteVendorDemoDraft(id: string): { removed: boolean } {
  const drafts = readDraftsStrict();
  const remaining = drafts.filter((draft) => draft.id !== id);
  if (remaining.length === drafts.length) return { removed: false };
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(remaining));
  notifyDraftsUpdated();
  return { removed: true };
}

export function subscribeToVendorDemoDrafts(onChange: () => void): () => void {
  window.addEventListener(UPDATE_EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(UPDATE_EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

export type VendorDemoDraftLookupResult =
  | { status: "found"; draft: VendorDemoDraft }
  | { status: "not-found" }
  | Extract<VendorDemoDraftsReadResult, { status: "error" }>;

export function getVendorDemoDraft(id: string): VendorDemoDraftLookupResult {
  const result = getVendorDemoDrafts();
  if (result.status === "error") return result;
  const draft = result.drafts.find((entry) => entry.id === id);
  return draft ? { status: "found", draft } : { status: "not-found" };
}

export type VendorDemoDraftUpdateResult =
  | { status: "updated"; draft: VendorDemoDraft }
  | { status: "not-found" }
  | { status: "conflict" }
  | { status: "error"; reason: "corrupt-data" | "storage-unavailable" | "invalid-input" | "write-failed" };

// Compare approved content, not JSON property order or unrelated stored properties.
function matchesBaseline(current: VendorDemoDraft, expected: VendorDemoDraft): boolean {
  const fields = ["vendorName", "title", "description", "category", "condition", "price", "quantity", "unit", "location"] as const;
  return current.id === expected.id && current.schemaVersion === expected.schemaVersion &&
    current.status === expected.status && current.createdAt === expected.createdAt &&
    current.photoName === expected.photoName &&
    fields.every((field) => current.values[field] === expected.values[field]);
}

export function updateVendorDemoDraft(
  id: string,
  values: VendorListingFormValues,
  expectedDraft: VendorDemoDraft,
): VendorDemoDraftUpdateResult {
  const input = vendorDemoDraftValuesSchema.safeParse(values);
  if (!input.success || !isDraft(expectedDraft) || expectedDraft.id !== id) {
    return { status: "error", reason: "invalid-input" };
  }
  const result = getVendorDemoDrafts();
  if (result.status === "error") return result;
  const index = result.drafts.findIndex((draft) => draft.id === id);
  if (index === -1) return { status: "not-found" };
  const current = result.drafts[index];
  if (!matchesBaseline(current, expectedDraft)) return { status: "conflict" };

  const updated = { ...current, values: { ...current.values, ...input.data } };
  const drafts = result.drafts.map((draft, position) => position === index ? updated : draft);
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(drafts));
  } catch {
    return { status: "error", reason: "write-failed" };
  }
  notifyDraftsUpdated();
  return { status: "updated", draft: updated };
}
