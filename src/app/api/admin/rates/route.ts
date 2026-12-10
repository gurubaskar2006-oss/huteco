import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminUser } from "@/lib/supabase/require-admin";

const updateSettingSchema = z.object({
  type: z.literal("setting"),
  buildingType: z.enum(["Residential", "Commercial", "Other"]),
  finishLevel: z.enum(["Basic", "Standard", "Premium"]),
  ratePerSqft: z.number().min(0),
  labourPct: z.number().min(0).max(100),
  otherChargesPct: z.number().min(0).max(100),
  validityDays: z.number().int().min(1).max(365),
  isDemo: z.boolean(),
});

const updateMaterialSchema = z.object({
  type: z.literal("material"),
  slug: z.string().min(1),
  unitPrice: z.number().min(0),
  defaultWastagePct: z.number().min(0).max(100),
  isDemo: z.boolean(),
});

const payloadSchema = z.union([updateSettingSchema, updateMaterialSchema]);

export async function PATCH(req: NextRequest) {
  const { user, serviceClient } = await requireAdminUser();
  if (!user || !serviceClient) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  const parsed = payloadSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid rate payload" }, { status: 400 });
  }

  if (parsed.data.type === "setting") {
    const d = parsed.data;
    const { error } = await serviceClient
      .from("estimate_settings")
      .upsert(
        {
          building_type: d.buildingType,
          finish_level: d.finishLevel,
          rate_per_sqft: d.ratePerSqft,
          labour_pct: d.labourPct,
          other_charges_pct: d.otherChargesPct,
          validity_days: d.validityDays,
          is_demo: d.isDemo,
          active: true,
        },
        { onConflict: "building_type,finish_level" }
      );

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    return NextResponse.json({ success: true });
  }

  // Material price update: deactivate previous active price, insert new versioned price
  const m = parsed.data;
  const { data: mat, error: matErr } = await serviceClient
    .from("materials")
    .select("id")
    .eq("slug", m.slug)
    .single();

  if (matErr || !mat) {
    return NextResponse.json({ error: "Material not found" }, { status: 404 });
  }

  await serviceClient
    .from("materials")
    .update({ default_wastage_pct: m.defaultWastagePct })
    .eq("id", mat.id);

  await serviceClient
    .from("material_prices")
    .update({ active: false, effective_until: new Date().toISOString() })
    .eq("material_id", mat.id)
    .eq("active", true);

  const { error: insertErr } = await serviceClient.from("material_prices").insert({
    material_id: mat.id,
    unit_price: m.unitPrice,
    active: true,
    is_demo: m.isDemo,
  });

  if (insertErr) {
    return NextResponse.json({ error: insertErr.message }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}
