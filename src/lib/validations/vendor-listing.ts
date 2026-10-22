import { z } from "zod";

// Current browser-demo create choices; these are not backend category or upload policies.
export const VENDOR_DEMO_CATEGORIES = ["Metals", "Plastics", "Paper", "Electronics", "Glass", "Other"] as const;
export const VENDOR_DEMO_CONDITIONS = ["Good", "Used", "Mixed", "Faulty"] as const;
export const VENDOR_DEMO_UNITS = ["kg", "tonne", "piece", "bundle"] as const;
export const VENDOR_DEMO_OPTION_LABELS: Partial<Record<string, string>> = {
  Paper: "Paper and cardboard",
  kg: "Per kilogram (kg)",
  tonne: "Per tonne",
  piece: "Per piece",
  bundle: "Per bundle",
};

function numericInput(message: string) {
  return z.string().trim()
    .regex(/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i, message)
    .transform(Number)
    .pipe(z.number().finite(message).min(0.01, message));
}

// Submission validation only: never apply this schema to persisted legacy records.
export const vendorDemoCreateSchema = z.object({
  vendorName: z.string().trim().min(2, "Please enter a shop or vendor name.").max(100),
  title: z.string().trim().min(3, "Please enter a listing title with at least 3 characters.").max(100),
  category: z.enum(VENDOR_DEMO_CATEGORIES, { error: "Please select a valid category." }),
  condition: z.enum(VENDOR_DEMO_CONDITIONS, { error: "Please select a valid condition." }),
  description: z.string().trim().min(10, "Please enter a description with at least 10 characters.").max(2000),
  price: numericInput("Please enter a valid price greater than zero.")
    .pipe(z.number().multipleOf(0.01, "Please enter a price in increments of 0.01.")),
  unit: z.enum(VENDOR_DEMO_UNITS, { error: "Please select a valid price unit." }),
  quantity: numericInput("Please enter a valid quantity greater than zero."),
  location: z.string().trim().min(2, "Please enter a shop location with at least 2 characters.").max(150),
});

export type VendorListingFormValues = {
  [Field in keyof z.input<typeof vendorDemoCreateSchema>]: string;
};
export type ValidatedVendorDemoListingInput = z.output<typeof vendorDemoCreateSchema>;

const vendorDemoPhotoSchema = z.object({
  type: z.string().startsWith("image/", "Please select a valid image file."),
  size: z.number().max(5 * 1024 * 1024, "The image must be 5 MB or smaller. Please choose a smaller file."),
});

export function getVendorDemoPhotoError(photo: Pick<File, "type" | "size">): string | null {
  const result = vendorDemoPhotoSchema.safeParse(photo);
  return result.success ? null : result.error.issues[0].message;
}

// Incomplete browser-demo work: retain strings exactly, with no numeric coercion.
export const vendorDemoDraftValuesSchema = z.object({
  vendorName: z.string().max(100),
  title: z.string().max(100),
  description: z.string().max(2000),
  category: z.union([z.literal(""), z.enum(VENDOR_DEMO_CATEGORIES)]),
  condition: z.union([z.literal(""), z.enum(VENDOR_DEMO_CONDITIONS)]),
  price: z.string(),
  quantity: z.string(),
  unit: z.union([z.literal(""), z.enum(VENDOR_DEMO_UNITS)]),
  location: z.string().max(150),
});
