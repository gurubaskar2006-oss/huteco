export type BuildingType = "Residential" | "Commercial" | "Other";
export type FinishLevel = "Basic" | "Standard" | "Premium";

export interface EstimateSetting {
  buildingType: BuildingType;
  finishLevel: FinishLevel;
  ratePerSqft: number;
  labourPct: number;
  otherChargesPct: number;
  validityDays: number;
  isDemo: boolean;
}

export interface MaterialPriceConfig {
  slug:
    | "bricks"
    | "cement"
    | "sand"
    | "aggregate"
    | "steel"
    | "concrete"
    | "tiles"
    | "paint";
  name: string;
  unit: string;
  category: string;
  unitPrice: number;
  defaultWastagePct: number;
  isDemo: boolean;
  effectiveFrom: string;
}

export interface DetailedMaterialInputs {
  enabled: boolean;
  // Brick masonry
  wallLengthFt: number;
  wallHeightFt: number;
  wallThicknessIn: 4.5 | 9;
  brickLengthMm: number;
  brickWidthMm: number;
  brickHeightMm: number;
  mortarJointMm: number;
  openingsAreaSqft: number;
  brickWastagePct: number;
  // Concrete & Plaster & Finishing
  concreteVolumeCuft: number;
  plasterAreaSqft: number;
  plasterThicknessMm: number;
  tileAreaSqft: number;
  paintAreaSqft: number;
  // Steel (manual or rough budgeting allowance)
  steelInputMode: "allowance" | "manual";
  steelManualKg: number;
  // Other custom work
  otherWorkCost: number;
  otherWorkDescription: string;
}

export interface EstimatorInputs {
  buildingType: BuildingType;
  builtUpArea: number;
  numberOfFloors: number;
  finishLevel: FinishLevel;
  additionalRequirements: string;
  detailed: DetailedMaterialInputs;
}

export interface CalculatedLineItem {
  itemName: string;
  category: string;
  quantity: number;
  unit: string;
  unitPrice: number;
  wastagePercentage: number;
  totalCost: number;
  calculationNotes: string;
}

export interface CalculatedEstimateResult {
  isDemoPricing: boolean;
  quickEstimateRate: number;
  quickEstimateTotal: number;
  detailedMaterialsTotal: number;
  labourCost: number;
  otherCharges: number;
  grandTotal: number;
  validityDays: number;
  items: CalculatedLineItem[];
  assumptions: string[];
  exclusions: string[];
  rateSnapshot: {
    capturedAt: string;
    isDemo: boolean;
    setting: EstimateSetting;
    materials: MaterialPriceConfig[];
  };
}
