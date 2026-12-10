import {
  CalculatedEstimateResult,
  CalculatedLineItem,
  EstimateSetting,
  EstimatorInputs,
  MaterialPriceConfig,
} from "./types";
import { findEstimateSetting } from "./demo-rates";

const CEMENT_BAG_VOLUME_CUM = 0.0347; // 50kg cement bag ≈ 0.0347 m³
const SQFT_TO_SQM = 0.092903;
const CUFT_TO_CUM = 0.0283168;

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

export function createDefaultDetailedInputs(builtUpArea: number) {
  const safeArea = Math.max(100, builtUpArea || 1200);
  return {
    enabled: false,
    wallLengthFt: Math.round(Math.sqrt(safeArea) * 4.5),
    wallHeightFt: 10,
    wallThicknessIn: 9 as const,
    brickLengthMm: 230,
    brickWidthMm: 110,
    brickHeightMm: 75,
    mortarJointMm: 10,
    openingsAreaSqft: Math.round(safeArea * 0.12),
    brickWastagePct: 5,
    concreteVolumeCuft: Math.round(safeArea * 0.45),
    plasterAreaSqft: Math.round(safeArea * 2.2),
    plasterThicknessMm: 12,
    tileAreaSqft: Math.round(safeArea * 0.85),
    paintAreaSqft: Math.round(safeArea * 2.6),
    steelInputMode: "allowance" as const,
    steelManualKg: Math.round(safeArea * 3.5),
    otherWorkCost: 0,
    otherWorkDescription: "",
  };
}

export function calculateEstimate(
  inputs: EstimatorInputs,
  settings: EstimateSetting[],
  materials: MaterialPriceConfig[]
): CalculatedEstimateResult {
  const setting = findEstimateSetting(
    settings,
    inputs.buildingType,
    inputs.finishLevel
  );

  const priceMap = new Map(materials.map((m) => [m.slug, m]));
  const getMaterial = (slug: MaterialPriceConfig["slug"]) =>
    priceMap.get(slug)!;

  const builtUpArea = Math.max(1, Number(inputs.builtUpArea) || 0);
  const quickEstimateRate = setting.ratePerSqft;
  const quickEstimateTotal = round2(builtUpArea * quickEstimateRate);

  const items: CalculatedLineItem[] = [];
  let detailedMaterialsTotal = 0;
  let labourCost = 0;
  let otherCharges = 0;

  if (inputs.detailed.enabled) {
    const d = inputs.detailed;

    // 1. Brick Masonry Calculation
    const grossWallSqft = Math.max(0, d.wallLengthFt * d.wallHeightFt);
    const netWallSqft = Math.max(0, grossWallSqft - d.openingsAreaSqft);
    const wallThicknessM = d.wallThicknessIn * 0.0254;
    const wallVolumeCum = netWallSqft * SQFT_TO_SQM * wallThicknessM;

    const brickVolM =
      (d.brickLengthMm / 1000) *
      (d.brickWidthMm / 1000) *
      (d.brickHeightMm / 1000);
    const brickWithMortarVolM =
      ((d.brickLengthMm + d.mortarJointMm) / 1000) *
      ((d.brickWidthMm + d.mortarJointMm) / 1000) *
      ((d.brickHeightMm + d.mortarJointMm) / 1000);

    const netBricks =
      brickWithMortarVolM > 0
        ? Math.ceil(wallVolumeCum / brickWithMortarVolM)
        : 0;
    const bricksWithWastage = Math.ceil(
      netBricks * (1 + d.brickWastagePct / 100)
    );
    const masonryMortarWetCum = Math.max(
      0,
      wallVolumeCum - netBricks * brickVolM
    );

    const brickMat = getMaterial("bricks");
    const brickCost = round2(bricksWithWastage * brickMat.unitPrice);
    items.push({
      itemName: brickMat.name,
      category: "Masonry",
      quantity: bricksWithWastage,
      unit: brickMat.unit,
      unitPrice: brickMat.unitPrice,
      wastagePercentage: d.brickWastagePct,
      totalCost: brickCost,
      calculationNotes: `Net wall ${round2(netWallSqft)} sq.ft (${d.wallThicknessIn}" thick) after ${d.openingsAreaSqft} sq.ft openings; ${d.brickLengthMm}x${d.brickWidthMm}x${d.brickHeightMm}mm + ${d.mortarJointMm}mm mortar joint.`,
    });

    // 2. Cement & Sand separated by work type (Concrete, Masonry Mortar, Plaster, Flooring Bedding)
    // 2a. Concrete (M20 1:1.5:3, dry factor 1.54)
    const concreteCum = Math.max(0, d.concreteVolumeCuft) * CUFT_TO_CUM;
    const concreteDryCum = concreteCum * 1.54;
    const concreteCementBags = Math.ceil(
      (concreteDryCum * (1 / 5.5)) / CEMENT_BAG_VOLUME_CUM
    );
    const concreteSandCft = round2(
      (concreteDryCum * (1.5 / 5.5)) / CUFT_TO_CUM
    );
    const concreteAggCft = round2((concreteDryCum * (3 / 5.5)) / CUFT_TO_CUM);

    // 2b. Masonry Mortar (1:6, dry factor 1.33)
    const mortarDryCum = masonryMortarWetCum * 1.33;
    const mortarCementBags = Math.ceil(
      (mortarDryCum * (1 / 7)) / CEMENT_BAG_VOLUME_CUM
    );
    const mortarSandCft = round2((mortarDryCum * (6 / 7)) / CUFT_TO_CUM);

    // 2c. Plastering (1:5, dry factor 1.33)
    const plasterWetCum =
      Math.max(0, d.plasterAreaSqft) *
      SQFT_TO_SQM *
      (Math.max(6, d.plasterThicknessMm) / 1000);
    const plasterDryCum = plasterWetCum * 1.33;
    const plasterCementBags = Math.ceil(
      (plasterDryCum * (1 / 6)) / CEMENT_BAG_VOLUME_CUM
    );
    const plasterSandCft = round2((plasterDryCum * (5 / 6)) / CUFT_TO_CUM);

    // 2d. Flooring Mortar Bedding (20mm thick 1:6, dry factor 1.33)
    const floorMortarWetCum = Math.max(0, d.tileAreaSqft) * SQFT_TO_SQM * 0.02;
    const floorMortarDryCum = floorMortarWetCum * 1.33;
    const floorCementBags = Math.ceil(
      (floorMortarDryCum * (1 / 7)) / CEMENT_BAG_VOLUME_CUM
    );
    const floorSandCft = round2((floorMortarDryCum * (6 / 7)) / CUFT_TO_CUM);

    const cementMat = getMaterial("cement");
    const totalCementRaw =
      concreteCementBags +
      mortarCementBags +
      plasterCementBags +
      floorCementBags;
    const totalCementWithWastage = Math.ceil(
      totalCementRaw * (1 + cementMat.defaultWastagePct / 100)
    );
    const cementCost = round2(totalCementWithWastage * cementMat.unitPrice);
    items.push({
      itemName: cementMat.name,
      category: "Binding",
      quantity: totalCementWithWastage,
      unit: cementMat.unit,
      unitPrice: cementMat.unitPrice,
      wastagePercentage: cementMat.defaultWastagePct,
      totalCost: cementCost,
      calculationNotes: `Concrete: ${concreteCementBags} bags | Masonry mortar: ${mortarCementBags} bags | Plaster: ${plasterCementBags} bags | Flooring: ${floorCementBags} bags.`,
    });

    const sandMat = getMaterial("sand");
    const totalSandRaw =
      concreteSandCft + mortarSandCft + plasterSandCft + floorSandCft;
    const totalSandWithWastage = round2(
      totalSandRaw * (1 + sandMat.defaultWastagePct / 100)
    );
    const sandCost = round2(totalSandWithWastage * sandMat.unitPrice);
    items.push({
      itemName: sandMat.name,
      category: "Aggregates",
      quantity: totalSandWithWastage,
      unit: sandMat.unit,
      unitPrice: sandMat.unitPrice,
      wastagePercentage: sandMat.defaultWastagePct,
      totalCost: sandCost,
      calculationNotes: `Concrete: ${concreteSandCft} CFT | Masonry mortar: ${mortarSandCft} CFT | Plaster: ${plasterSandCft} CFT | Flooring: ${floorSandCft} CFT.`,
    });

    // 3. Coarse Aggregate (for Concrete)
    const aggMat = getMaterial("aggregate");
    const totalAggWithWastage = round2(
      concreteAggCft * (1 + aggMat.defaultWastagePct / 100)
    );
    const aggCost = round2(totalAggWithWastage * aggMat.unitPrice);
    items.push({
      itemName: aggMat.name,
      category: "Aggregates",
      quantity: totalAggWithWastage,
      unit: aggMat.unit,
      unitPrice: aggMat.unitPrice,
      wastagePercentage: aggMat.defaultWastagePct,
      totalCost: aggCost,
      calculationNotes: `Derived from ${d.concreteVolumeCuft} Cu.Ft of M20 (1:1.5:3) concrete work.`,
    });

    // 4. Steel (Rough Budgeting Allowance or Manual Engineer Input)
    const steelMat = getMaterial("steel");
    const steelBaseKg =
      d.steelInputMode === "manual"
        ? Math.max(0, d.steelManualKg)
        : Math.round(builtUpArea * 3.5);
    const steelWithWastage = round2(
      steelBaseKg * (1 + steelMat.defaultWastagePct / 100)
    );
    const steelCost = round2(steelWithWastage * steelMat.unitPrice);
    items.push({
      itemName: steelMat.name,
      category: "Structural",
      quantity: steelWithWastage,
      unit: steelMat.unit,
      unitPrice: steelMat.unitPrice,
      wastagePercentage: steelMat.defaultWastagePct,
      totalCost: steelCost,
      calculationNotes:
        d.steelInputMode === "manual"
          ? "Manual structural steel input provided by user. Verify with approved BBS."
          : "Rough budgeting allowance (~3.5 kg/sq.ft). Not a structural calculation; verify with structural engineer drawings.",
    });

    // 5. Flooring & Tiles
    const tileMat = getMaterial("tiles");
    const tilesQty = round2(
      Math.max(0, d.tileAreaSqft) * (1 + tileMat.defaultWastagePct / 100)
    );
    const tilesCost = round2(tilesQty * tileMat.unitPrice);
    items.push({
      itemName: tileMat.name,
      category: "Finishing",
      quantity: tilesQty,
      unit: tileMat.unit,
      unitPrice: tileMat.unitPrice,
      wastagePercentage: tileMat.defaultWastagePct,
      totalCost: tilesCost,
      calculationNotes: `Based on ${d.tileAreaSqft} sq.ft tiled area + ${tileMat.defaultWastagePct}% cutting wastage.`,
    });

    // 6. Paint
    const paintMat = getMaterial("paint");
    const paintLitres = round2(
      (Math.max(0, d.paintAreaSqft) / 120) *
        (1 + paintMat.defaultWastagePct / 100)
    );
    const paintCost = round2(paintLitres * paintMat.unitPrice);
    items.push({
      itemName: paintMat.name,
      category: "Finishing",
      quantity: paintLitres,
      unit: paintMat.unit,
      unitPrice: paintMat.unitPrice,
      wastagePercentage: paintMat.defaultWastagePct,
      totalCost: paintCost,
      calculationNotes: `Based on ${d.paintAreaSqft} sq.ft paintable surface at ~120 sq.ft/litre (2 coats).`,
    });

    detailedMaterialsTotal = round2(
      items.reduce((sum, item) => sum + item.totalCost, 0)
    );

    labourCost = round2(
      detailedMaterialsTotal * (setting.labourPct / 100)
    );
    const customWork = Math.max(0, Number(d.otherWorkCost) || 0);
    otherCharges = round2(
      detailedMaterialsTotal * (setting.otherChargesPct / 100) + customWork
    );
  } else {
    // Quick Estimate Breakdown (Labour & Other Charges derived from Quick Estimate Total)
    labourCost = round2(quickEstimateTotal * (setting.labourPct / 100));
    otherCharges = round2(
      quickEstimateTotal * (setting.otherChargesPct / 100)
    );
  }

  const grandTotal = inputs.detailed.enabled
    ? round2(detailedMaterialsTotal + labourCost + otherCharges)
    : quickEstimateTotal;

  const isDemoPricing =
    setting.isDemo || materials.some((m) => m.isDemo);

  const assumptions = [
    `Building Type: ${inputs.buildingType}, Built-up Area: ${builtUpArea.toLocaleString("en-IN")} sq.ft across ${inputs.numberOfFloors} floor(s), Finish Level: ${inputs.finishLevel}.`,
    inputs.detailed.enabled
      ? "Detailed material quantities are calculated separately for masonry, concrete, plastering, and flooring bedding using standard civil engineering dry-volume factors."
      : `Quick estimate is computed at ${quickEstimateRate.toLocaleString("en-IN")} INR/sq.ft (${setting.labourPct}% indicative labour & ${setting.otherChargesPct}% supervision/overhead allowance included).`,
    "Steel quantity is a rough budgeting allowance unless entered directly from structural engineer-approved drawings.",
    isDemoPricing
      ? "DEMO PRICING NOTICE: Unit rates used in this preview are sample values for estimation testing only and do not represent official HUTECO quotations."
      : "Unit rates reflect HUTECO's configured baseline rates at the time of estimate generation.",
  ];

  const exclusions = [
    "Statutory government approvals, plan sanction fees, and utility connection deposits.",
    "Deep foundation / piling, soil testing, or rock excavation beyond standard footing depth.",
    "Compound wall, borewell, septic tank, solar installation, and external landscaping unless explicitly scoped.",
    "Furnishing, loose furniture, white goods, and custom architectural lighting fixtures.",
  ];

  return {
    isDemoPricing,
    quickEstimateRate,
    quickEstimateTotal,
    detailedMaterialsTotal,
    labourCost,
    otherCharges,
    grandTotal,
    validityDays: setting.validityDays,
    items,
    assumptions,
    exclusions,
    rateSnapshot: {
      capturedAt: new Date().toISOString(),
      isDemo: isDemoPricing,
      setting,
      materials,
    },
  };
}
