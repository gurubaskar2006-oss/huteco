import { z } from "zod";

export const buildingTypeSchema = z.enum(["Residential", "Commercial", "Other"]);
export const finishLevelSchema = z.enum(["Basic", "Standard", "Premium"]);

const DUMMY_MOBILE_PATTERNS = new Set([
  "1234567890",
  "0123456789",
  "9876543210",
  "6789012345",
  "7890123456",
  "8901234567",
]);

export function validateIndianMobile(raw: string): {
  valid: boolean;
  normalized: string;
  message?: string;
} {
  const digitsOnly = raw.replace(/[\s\-()+]/g, "");
  let tenDigits = digitsOnly;

  if (digitsOnly.length === 12 && digitsOnly.startsWith("91")) {
    tenDigits = digitsOnly.slice(2);
  } else if (digitsOnly.length === 11 && digitsOnly.startsWith("0")) {
    tenDigits = digitsOnly.slice(1);
  }

  if (!/^[6-9]\d{9}$/.test(tenDigits)) {
    return {
      valid: false,
      normalized: tenDigits,
      message:
        "Please enter a valid 10-digit Indian mobile number starting with 6, 7, 8, or 9.",
    };
  }

  if (/^(\d)\1{9}$/.test(tenDigits) || DUMMY_MOBILE_PATTERNS.has(tenDigits)) {
    return {
      valid: false,
      normalized: tenDigits,
      message: "Please enter a real mobile number (test/sequential numbers are not accepted).",
    };
  }

  return { valid: true, normalized: tenDigits };
}

export const mobileNumberSchema = z
  .string()
  .trim()
  .superRefine((val, ctx) => {
    const res = validateIndianMobile(val);
    if (!res.valid) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: res.message || "Invalid mobile number.",
      });
    }
  });

export const detailedMaterialInputsSchema = z.object({
  enabled: z.boolean(),
  wallLengthFt: z.number().min(0).max(100000),
  wallHeightFt: z.number().min(1).max(100),
  wallThicknessIn: z.union([z.literal(4.5), z.literal(9)]),
  brickLengthMm: z.number().min(50).max(500),
  brickWidthMm: z.number().min(50).max(500),
  brickHeightMm: z.number().min(30).max(400),
  mortarJointMm: z.number().min(0).max(40),
  openingsAreaSqft: z.number().min(0).max(50000),
  brickWastagePct: z.number().min(0).max(50),
  concreteVolumeCuft: z.number().min(0).max(500000),
  plasterAreaSqft: z.number().min(0).max(500000),
  plasterThicknessMm: z.number().min(6).max(50),
  tileAreaSqft: z.number().min(0).max(500000),
  paintAreaSqft: z.number().min(0).max(1000000),
  steelInputMode: z.enum(["allowance", "manual"]),
  steelManualKg: z.number().min(0).max(1000000),
  otherWorkCost: z.number().min(0).max(100000000),
  otherWorkDescription: z.string().max(300).optional().default(""),
});

export const estimatorInputsSchema = z.object({
  buildingType: buildingTypeSchema,
  builtUpArea: z.number().min(100, "Built-up area must be at least 100 sq.ft.").max(1000000),
  numberOfFloors: z.number().int().min(1).max(100),
  finishLevel: finishLevelSchema,
  additionalRequirements: z.string().max(600).optional().default(""),
  detailed: detailedMaterialInputsSchema,
});

export const customerDetailsSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Please enter your full name.")
    .max(120, "Name is too long."),
  mobileNumber: mobileNumberSchema,
  constructionLocation: z
    .string()
    .trim()
    .min(2, "Please enter the construction location.")
    .max(200, "Location is too long."),
  email: z
    .string()
    .trim()
    .email("Please enter a valid email address.")
    .optional()
    .or(z.literal("")),
  consentGiven: z.literal(true, {
    errorMap: () => ({
      message: "Please confirm consent so HUTECO can respond to your estimate request.",
    }),
  }),
});

export const submitEstimateRequestSchema = z.object({
  idempotencyKey: z.string().uuid("Invalid submission token."),
  websiteHoneypot: z.string().max(0, "Spam detected.").optional().default(""),
  estimator: estimatorInputsSchema,
  customer: customerDetailsSchema,
});

export const contactEnquirySchema = z.object({
  websiteHoneypot: z.string().max(0, "Spam detected.").optional().default(""),
  fullName: z.string().trim().min(2, "Please enter your full name.").max(120),
  mobileNumber: mobileNumberSchema,
  email: z
    .string()
    .trim()
    .email("Please enter a valid email address.")
    .optional()
    .or(z.literal("")),
  subject: z.string().trim().max(150).optional().default(""),
  message: z
    .string()
    .trim()
    .min(5, "Please enter a brief message.")
    .max(2000),
});
