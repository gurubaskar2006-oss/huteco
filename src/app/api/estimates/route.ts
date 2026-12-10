import { NextRequest, NextResponse } from "next/server";
import { calculateEstimate } from "@/lib/estimator/calculations";
import { loadActivePricingConfig } from "@/lib/estimator/server-rates";
import { dispatchEstimateNotifications } from "@/lib/notifications/dispatcher";
import { generateEstimatePdfBytes } from "@/lib/pdf/generate-estimate-pdf";
import { checkRateLimit } from "@/lib/security/rate-limit";
import { createServiceRoleClient } from "@/lib/supabase/admin";
import {
  isEmailConfigured,
  isSupabaseServerConfigured,
  isWhatsAppConfigured,
} from "@/lib/supabase/config";
import { submitEstimateRequestSchema } from "@/lib/validation/estimate";

export async function POST(req: NextRequest) {
  try {
    const ip =
      req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
    const rateCheck = checkRateLimit(`estimate:${ip}`, 10, 60_000);

    if (!rateCheck.allowed) {
      return NextResponse.json(
        {
          error: "Too many requests. Please wait a moment before submitting again.",
        },
        {
          status: 429,
          headers: { "Retry-After": String(rateCheck.retryAfterSeconds) },
        }
      );
    }

    const rawBody = await req.json().catch(() => null);
    if (!rawBody) {
      return NextResponse.json(
        { error: "Invalid request payload." },
        { status: 400 }
      );
    }

    const parsed = submitEstimateRequestSchema.safeParse(rawBody);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Please check your submitted details and try again.",
          issues: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    if (!isSupabaseServerConfigured()) {
      return NextResponse.json(
        {
          code: "SUPABASE_NOT_CONFIGURED",
          error:
            "Database connection is not configured yet. Set NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, and SUPABASE_SERVICE_ROLE_KEY in .env.local to enable estimate saving.",
        },
        { status: 503 }
      );
    }

    const supabase = createServiceRoleClient();
    if (!supabase) {
      return NextResponse.json(
        { error: "Database client could not be initialized." },
        { status: 503 }
      );
    }

    const { idempotencyKey, estimator, customer } = parsed.data;

    // 1. Load trusted server-side pricing and recalculate all costs
    const { settings, materials } = await loadActivePricingConfig();
    const calculated = calculateEstimate(estimator, settings, materials);

    const emailInitialStatus = isEmailConfigured() ? "pending" : "not_configured";
    const whatsappInitialStatus = isWhatsAppConfigured()
      ? "pending"
      : "not_configured";

    // 2. Atomic database save via PostgreSQL RPC (customer + estimate + items + notification jobs)
    const { data: rpcRows, error: rpcError } = await supabase.rpc(
      "submit_huteco_estimate",
      {
        p_idempotency_key: idempotencyKey,
        p_full_name: customer.fullName,
        p_mobile_number: customer.mobileNumber,
        p_email: customer.email || "",
        p_construction_location: customer.constructionLocation,
        p_consent_given: customer.consentGiven,
        p_building_type: estimator.buildingType,
        p_built_up_area: estimator.builtUpArea,
        p_number_of_floors: estimator.numberOfFloors,
        p_finish_level: estimator.finishLevel,
        p_quick_estimate_rate: calculated.quickEstimateRate,
        p_quick_estimate_total: calculated.quickEstimateTotal,
        p_detailed_estimate_total: calculated.detailedMaterialsTotal,
        p_labour_cost: calculated.labourCost,
        p_other_charges: calculated.otherCharges,
        p_grand_total: calculated.grandTotal,
        p_validity_days: calculated.validityDays,
        p_assumptions: calculated.assumptions,
        p_exclusions: calculated.exclusions,
        p_rate_snapshot: calculated.rateSnapshot,
        p_estimate_inputs: estimator,
        p_items: calculated.items,
        p_email_status: emailInitialStatus,
        p_email_recipient: process.env.HUTECO_NOTIFICATION_EMAIL?.trim() || "",
        p_whatsapp_status: whatsappInitialStatus,
        p_whatsapp_recipient:
          process.env.HUTECO_WHATSAPP_RECIPIENT?.trim() || "",
      }
    );

    if (rpcError || !rpcRows || rpcRows.length === 0) {
      console.error("Supabase submit_huteco_estimate error:", rpcError);
      return NextResponse.json(
        {
          error:
            "We could not save your estimate right now. Please try again safely.",
        },
        { status: 500 }
      );
    }

    const saved = rpcRows[0] as {
      estimate_id: string;
      estimate_number: string;
      customer_id: string;
      created_at: string;
      already_existed: boolean;
    };

    // 3. Generate PDF bytes after successful database save
    const pdfBytes = await generateEstimatePdfBytes({
      estimateNumber: saved.estimate_number,
      createdAt: saved.created_at,
      validityDays: calculated.validityDays,
      isDemoPricing: calculated.isDemoPricing,
      customer: {
        fullName: customer.fullName,
        mobileNumber: customer.mobileNumber,
        constructionLocation: customer.constructionLocation,
        email: customer.email || null,
      },
      building: {
        buildingType: estimator.buildingType,
        builtUpArea: estimator.builtUpArea,
        numberOfFloors: estimator.numberOfFloors,
        finishLevel: estimator.finishLevel,
        additionalRequirements: estimator.additionalRequirements,
      },
      totals: {
        quickEstimateRate: calculated.quickEstimateRate,
        quickEstimateTotal: calculated.quickEstimateTotal,
        detailedMaterialsTotal: calculated.detailedMaterialsTotal,
        labourCost: calculated.labourCost,
        otherCharges: calculated.otherCharges,
        grandTotal: calculated.grandTotal,
      },
      items: calculated.items,
      assumptions: calculated.assumptions,
      exclusions: calculated.exclusions,
    });

    // 4. Process email & WhatsApp notifications independently (only on first creation)
    if (!saved.already_existed) {
      await dispatchEstimateNotifications(saved.estimate_id, {
        estimateNumber: saved.estimate_number,
        customerName: customer.fullName,
        mobileNumber: customer.mobileNumber,
        constructionLocation: customer.constructionLocation,
        buildingType: estimator.buildingType,
        builtUpArea: estimator.builtUpArea,
        numberOfFloors: estimator.numberOfFloors,
        finishLevel: estimator.finishLevel,
        grandTotal: calculated.grandTotal,
        pdfBytes,
      });
    }

    return NextResponse.json({
      success: true,
      estimateId: saved.estimate_id,
      estimateNumber: saved.estimate_number,
      createdAt: saved.created_at,
      alreadyExisted: saved.already_existed,
      calculated,
      pdfBase64: Buffer.from(pdfBytes).toString("base64"),
      notifications: {
        email: emailInitialStatus,
        whatsapp: whatsappInitialStatus,
      },
    });
  } catch (err) {
    console.error("POST /api/estimates unhandled error:", err);
    return NextResponse.json(
      { error: "An unexpected error occurred while processing your estimate." },
      { status: 500 }
    );
  }
}
