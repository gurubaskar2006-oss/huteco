import { NextRequest, NextResponse } from "next/server";
import { requireAdminUser } from "@/lib/supabase/require-admin";
import { generateEstimatePdfBytes } from "@/lib/pdf/generate-estimate-pdf";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { user, serviceClient } = await requireAdminUser();
  if (!user || !serviceClient) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;

  const { data: est, error } = await serviceClient
    .from("estimates")
    .select(
      "*, customers(full_name, mobile_number, email, construction_location), estimate_items(*)"
    )
    .eq("id", id)
    .single();

  if (error || !est) {
    return NextResponse.json({ error: "Estimate not found" }, { status: 404 });
  }

  const cust = est.customers as {
    full_name: string;
    mobile_number: string;
    email: string | null;
    construction_location: string;
  };
  const items = Array.isArray(est.estimate_items)
    ? est.estimate_items.map((it: Record<string, unknown>) => ({
        itemName: String(it.item_name),
        category: String(it.category),
        quantity: Number(it.quantity),
        unit: String(it.unit),
        unitPrice: Number(it.unit_price),
        wastagePercentage: Number(it.wastage_percentage),
        totalCost: Number(it.total_cost),
        calculationNotes: String(it.calculation_notes || ""),
      }))
    : [];

  const snapshot = (est.rate_snapshot || {}) as { isDemo?: boolean };
  const pdfBytes = await generateEstimatePdfBytes({
    estimateNumber: est.estimate_number,
    createdAt: est.created_at,
    validityDays: Number(est.validity_days) || 15,
    isDemoPricing: Boolean(snapshot.isDemo),
    customer: {
      fullName: cust.full_name,
      mobileNumber: cust.mobile_number,
      constructionLocation: cust.construction_location,
      email: cust.email,
    },
    building: {
      buildingType: est.building_type,
      builtUpArea: Number(est.built_up_area),
      numberOfFloors: Number(est.number_of_floors),
      finishLevel: est.finish_level,
    },
    totals: {
      quickEstimateRate: Number(est.quick_estimate_rate),
      quickEstimateTotal: Number(est.quick_estimate_total),
      detailedMaterialsTotal: Number(est.detailed_estimate_total),
      labourCost: Number(est.labour_cost),
      otherCharges: Number(est.other_charges),
      grandTotal: Number(est.grand_total),
    },
    items,
    assumptions: Array.isArray(est.assumptions) ? est.assumptions : [],
    exclusions: Array.isArray(est.exclusions) ? est.exclusions : [],
  });

  return new NextResponse(Buffer.from(pdfBytes), {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${est.estimate_number}.pdf"`,
    },
  });
}
