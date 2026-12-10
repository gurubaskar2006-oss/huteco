import { BuildingType, EstimateSetting, FinishLevel, MaterialPriceConfig } from "./types";

/**
 * SAMPLE DEMO RATES FOR DEVELOPMENT & PREVIEW ONLY.
 * These are NOT official HUTECO construction prices or Dindigul market rates.
 * Authorised admins configure actual rates in the Admin Dashboard -> Price Management.
 */
export const DEMO_ESTIMATE_SETTINGS: EstimateSetting[] = [
  { buildingType: "Residential", finishLevel: "Basic", ratePerSqft: 1650, labourPct: 26, otherChargesPct: 5, validityDays: 15, isDemo: true },
  { buildingType: "Residential", finishLevel: "Standard", ratePerSqft: 2100, labourPct: 25, otherChargesPct: 5, validityDays: 15, isDemo: true },
  { buildingType: "Residential", finishLevel: "Premium", ratePerSqft: 2750, labourPct: 24, otherChargesPct: 6, validityDays: 15, isDemo: true },
  { buildingType: "Commercial", finishLevel: "Basic", ratePerSqft: 1850, labourPct: 25, otherChargesPct: 5, validityDays: 15, isDemo: true },
  { buildingType: "Commercial", finishLevel: "Standard", ratePerSqft: 2350, labourPct: 24, otherChargesPct: 5, validityDays: 15, isDemo: true },
  { buildingType: "Commercial", finishLevel: "Premium", ratePerSqft: 3100, labourPct: 23, otherChargesPct: 6, validityDays: 15, isDemo: true },
  { buildingType: "Other", finishLevel: "Basic", ratePerSqft: 1550, labourPct: 25, otherChargesPct: 5, validityDays: 15, isDemo: true },
  { buildingType: "Other", finishLevel: "Standard", ratePerSqft: 1950, labourPct: 25, otherChargesPct: 5, validityDays: 15, isDemo: true },
  { buildingType: "Other", finishLevel: "Premium", ratePerSqft: 2550, labourPct: 24, otherChargesPct: 6, validityDays: 15, isDemo: true },
];

export const DEMO_MATERIAL_PRICES: MaterialPriceConfig[] = [
  { slug: "bricks", name: "Clay / Modular Bricks", unit: "Nos", category: "Masonry", unitPrice: 9.5, defaultWastagePct: 5, isDemo: true, effectiveFrom: "2026-01-01T00:00:00Z" },
  { slug: "cement", name: "OPC / PPC Cement (50kg Bag)", unit: "Bags", category: "Binding", unitPrice: 395, defaultWastagePct: 3, isDemo: true, effectiveFrom: "2026-01-01T00:00:00Z" },
  { slug: "sand", name: "M-Sand / River Sand", unit: "CFT", category: "Aggregates", unitPrice: 58, defaultWastagePct: 5, isDemo: true, effectiveFrom: "2026-01-01T00:00:00Z" },
  { slug: "aggregate", name: "Coarse Aggregate (20mm/12mm)", unit: "CFT", category: "Aggregates", unitPrice: 48, defaultWastagePct: 5, isDemo: true, effectiveFrom: "2026-01-01T00:00:00Z" },
  { slug: "steel", name: "TMT Reinforcement Steel", unit: "Kg", category: "Structural", unitPrice: 74, defaultWastagePct: 3, isDemo: true, effectiveFrom: "2026-01-01T00:00:00Z" },
  { slug: "concrete", name: "Ready-Mix / Site Concrete", unit: "Cu.Ft", category: "Structural", unitPrice: 195, defaultWastagePct: 3, isDemo: true, effectiveFrom: "2026-01-01T00:00:00Z" },
  { slug: "tiles", name: "Flooring & Wall Tiles", unit: "Sq.Ft", category: "Finishing", unitPrice: 85, defaultWastagePct: 7, isDemo: true, effectiveFrom: "2026-01-01T00:00:00Z" },
  { slug: "paint", name: "Interior & Exterior Paint", unit: "Litre", category: "Finishing", unitPrice: 340, defaultWastagePct: 5, isDemo: true, effectiveFrom: "2026-01-01T00:00:00Z" },
];

export function findEstimateSetting(
  settings: EstimateSetting[],
  buildingType: BuildingType,
  finishLevel: FinishLevel
): EstimateSetting {
  const match = settings.find(
    (s) => s.buildingType === buildingType && s.finishLevel === finishLevel
  );
  if (match) return match;
  return (
    DEMO_ESTIMATE_SETTINGS.find(
      (s) => s.buildingType === buildingType && s.finishLevel === finishLevel
    ) ?? DEMO_ESTIMATE_SETTINGS[1]
  );
}
