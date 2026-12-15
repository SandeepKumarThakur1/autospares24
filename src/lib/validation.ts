import { z } from "zod";

// Shared request schemas — the API validates every body with these.

export const cartItemsSchema = z.object({
  items: z
    .array(z.object({ productId: z.string().min(1).max(40), qty: z.number().int().min(1).max(20) }))
    .max(50),
});

export const addressSchema = z.object({
  fullName: z.string().trim().min(2, "Enter your full name").max(80),
  email: z.email("Enter a valid email"),
  phone: z.string().trim().min(6, "Enter a valid phone number").max(20),
  street: z.string().trim().min(3, "Enter street and house number").max(120),
  city: z.string().trim().min(2, "Enter a city").max(60),
  postalCode: z.string().trim().min(3, "Enter a postal code").max(12),
  country: z.string().length(2),
});

export const checkoutSchema = cartItemsSchema.extend({
  address: addressSchema,
  delivery: z.enum(["standard", "express", "pickup"]),
  idempotencyKey: z.string().min(8).max(64),
});

export const partRequestSchema = z.object({
  query: z.string().trim().min(2, "Describe the part you need").max(200),
  vehicle: z.string().max(120).optional(),
  email: z.email("Enter a valid email"),
  note: z.string().max(1000).optional(),
});

export type Address = z.infer<typeof addressSchema>;

// ── Authentication ─────────────────────────────────

export const loginSchema = z.object({
  email: z.email("Enter a valid email").transform((e) => e.toLowerCase()),
  password: z.string().min(1, "Enter your password").max(200),
});

const password = z
  .string()
  .min(8, "At least 8 characters")
  .max(200)
  .regex(/[A-Za-z]/, "Include at least one letter")
  .regex(/[0-9]/, "Include at least one number");

export const signupSchema = z
  .object({
    type: z.enum(["person", "business"]),
    firstName: z.string().trim().min(1, "Enter your first name").max(60),
    lastName: z.string().trim().min(1, "Enter your last name").max(60),
    email: z.email("Enter a valid email").transform((e) => e.toLowerCase()),
    password,
    password2: z.string(),
    terms: z.literal("on", { error: "You must accept the terms" }),
    company: z.string().trim().max(120).optional(),
    regNo: z.string().trim().max(40).optional(),
    vat: z.string().trim().max(40).optional(),
    city: z.string().trim().max(60).optional(),
    country: z.string().trim().max(2).optional(),
  })
  .refine((d) => d.password === d.password2, { path: ["password2"], message: "Passwords do not match" })
  .refine((d) => d.type === "person" || (d.company && d.company.length >= 2), { path: ["company"], message: "Enter the company name" })
  .refine((d) => d.type === "person" || (d.regNo && d.regNo.length >= 2), { path: ["regNo"], message: "Enter the registration number" })
  .refine((d) => d.type === "person" || (d.city && d.city.length >= 2), { path: ["city"], message: "Enter the city" })
  .refine((d) => d.type === "person" || (d.country && d.country.length === 2), { path: ["country"], message: "Select a country" });

// ── Seller products ────────────────────────────────

const optionalInt = (min: number, max: number, msg: string) =>
  z.preprocess((v) => (v === "" || v == null ? undefined : Number(v)), z.number({ error: msg }).int(msg).min(min, msg).max(max, msg).optional());

export const productSchema = z.object({
  id: z.string().max(40).optional(),
  title: z.string().trim().min(3, "Enter a title (at least 3 characters)").max(140),
  categoryId: z.string().min(1, "Select a category").max(60),
  condition: z.enum(["NEW", "USED", "REFURBISHED", "FOR_PARTS"], { error: "Select a condition" }),
  partNumber: z.string().trim().max(60).optional(),
  oemNumbers: z.string().trim().max(300).optional(),
  price: z
    .string()
    .trim()
    .regex(/^\d{1,7}([.,]\d{1,2})?$/, "Enter a price like 120 or 120.50")
    .transform((v) => Math.round(Number(v.replace(",", ".")) * 100))
    .refine((c) => c > 0, "Price must be more than 0"),
  stock: z.preprocess((v) => Number(v), z.number({ error: "Enter stock" }).int("Whole number").min(0, "Can't be negative").max(9999)),
  warrantyMonths: z.preprocess((v) => (v === "" || v == null ? 0 : Number(v)), z.number().int().min(0).max(60)),
  description: z.string().trim().max(5000).optional(),
  donorYear: optionalInt(1950, 2035, "Enter a year between 1950 and 2035"),
  mileageKm: optionalInt(0, 2_000_000, "Enter mileage in km"),
  gearbox: z.enum(["MANUAL", "AUTOMATIC", ""]).optional(),
  variantIds: z.array(z.string().min(1).max(80)).min(1, "Add at least one compatible vehicle").max(300),
  keepImageIds: z.array(z.string().max(40)).max(12),
  primary: z.string().max(60).optional(),
});

// ── Returns ────────────────────────────────────────

export const returnRequestSchema = z.object({
  number: z.string().trim().min(1, "Missing order number").max(40),
  reason: z.string().trim().min(2, "Select a reason").max(200),
  details: z.string().trim().max(1000).default(""),
});

const checkbox = z.preprocess((v) => v === "on" || v === "true" || v === true, z.boolean());

export const returnDecisionSchema = z.object({
  returnId: z.string().min(1).max(40),
  action: z.string().trim().min(1, "Choose an action").max(40),
  restock: checkbox,
  refund: z.preprocess(
    (v) => (v === "" || v == null ? undefined : Math.round(Number(String(v).replace(",", ".")) * 100)),
    z.number({ error: "Enter a refund amount like 120 or 120.50" }).int().min(0).max(100_000_000).optional(),
  ),
  note: z.string().trim().max(1000).optional(),
});

export type ReturnRequestInput = z.infer<typeof returnRequestSchema>;
export type ReturnDecisionInput = z.infer<typeof returnDecisionSchema>;