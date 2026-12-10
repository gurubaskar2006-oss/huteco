import { createServiceRoleClient } from "@/lib/supabase/admin";
import {
  DEMO_ESTIMATE_SETTINGS,
  DEMO_MATERIAL_PRICES,
} from "./demo-rates";
import {
  BuildingType,
  EstimateSetting,
  FinishLevel,
  MaterialPriceConfig,
} from "./types";

export interface LoadedRatesResult {
  settings: EstimateSetting[];
  materials: MaterialPriceConfig[];
  source: "database" | "demo";
}

/**
 * Fetches active estimate settings and material prices from Supabase when configured.
 * Falls back to clearly labelled DEMO rates when Supabase is not yet configured or tables are empty.
 */
export async function loadActivePricingConfig(): Promise<LoadedRatesResult> {
  const supabase = createServiceRoleClient();
  if (!supabase) {
    return {
      settings: DEMO_ESTIMATE_SETTINGS,
      materials: DEMO_MATERIAL_PRICES,
      source: "demo",
    };
  }

  try {
    const [{ data: settingsRows, error: settingsErr }, { data: materialRows, error: matErr }] =
      await Promise.all([
        supabase
          .from("estimate_settings")
          .select(
            "building_type, finish_level, rate_per_sqft, labour_pct, other_charges_pct, validity_days, is_demo"
          )
          .eq("active", true),
        supabase
          .from("materials")
          .select(
            "slug, name, unit, category, default_wastage_pct, material_prices(unit_price, effective_from, active, is_demo)"
          )
          .eq("active", true),
      ]);

    if (settingsErr || matErr || !settingsRows?.length || !materialRows?.length) {
      return {
        settings: DEMO_ESTIMATE_SETTINGS,
        materials: DEMO_MATERIAL_PRICES,
        source: "demo",
      };
    }

    const settings: EstimateSetting[] = settingsRows.map((r) => ({
      buildingType: r.building_type as BuildingType,
      finishLevel: r.finish_level as FinishLevel,
      ratePerSqft: Number(r.rate_per_sqft),
      labourPct: Number(r.labour_pct),
      otherChargesPct: Number(r.other_charges_pct),
      validityDays: Number(r.validity_days),
      isDemo: Boolean(r.is_demo),
    }));

    const materials: MaterialPriceConfig[] = materialRows.map((m) => {
      const activePrice = Array.isArray(m.material_prices)
        ? m.material_prices.find((p: { active: boolean }) => p.active)
        : null;
      const fallback = DEMO_MATERIAL_PRICES.find((d) => d.slug === m.slug);

      return {
        slug: m.slug as MaterialPriceConfig["slug"],
        name: m.name,
        unit: m.unit,
        category: m.category,
        unitPrice: activePrice
          ? Number(activePrice.unit_price)
          : (fallback?.unitPrice ?? 0),
        defaultWastagePct: Number(m.default_wastage_pct),
        isDemo: activePrice ? Boolean(activePrice.is_demo) : true,
        effectiveFrom: activePrice?.effective_from ?? new Date().toISOString(),
      };
    });

    return { settings, materials, source: "database" };
  } catch {
    return {
      settings: DEMO_ESTIMATE_SETTINGS,
      materials: DEMO_MATERIAL_PRICES,
      source: "demo",
    };
  }
}
