import { NextRequest, NextResponse } from "next/server";
import { checkRateLimit } from "@/lib/security/rate-limit";
import { createServiceRoleClient } from "@/lib/supabase/admin";
import { isSupabaseServerConfigured } from "@/lib/supabase/config";
import { contactEnquirySchema } from "@/lib/validation/estimate";

export async function POST(req: NextRequest) {
  try {
    const ip =
      req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
    const rateCheck = checkRateLimit(`contact:${ip}`, 10, 60_000);
    if (!rateCheck.allowed) {
      return NextResponse.json(
        { error: "Too many enquiries. Please wait a moment and try again." },
        { status: 429 }
      );
    }

    const body = await req.json().catch(() => null);
    const parsed = contactEnquirySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Please review your contact details and message.",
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
            "Database connection is not configured yet. Please reach us directly by phone or WhatsApp.",
        },
        { status: 503 }
      );
    }

    const supabase = createServiceRoleClient();
    if (!supabase) {
      return NextResponse.json(
        { error: "Database client unavailable." },
        { status: 503 }
      );
    }

    const { fullName, mobileNumber, email, subject, message } = parsed.data;
    const { data, error } = await supabase
      .from("contact_enquiries")
      .insert({
        full_name: fullName,
        mobile_number: mobileNumber,
        email: email || null,
        subject: subject || "General Enquiry",
        message,
      })
      .select("id, created_at")
      .single();

    if (error) {
      console.error("Contact enquiry insert error:", error);
      return NextResponse.json(
        { error: "Could not save your enquiry. Please try again." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      enquiryId: data.id,
      createdAt: data.created_at,
    });
  } catch (err) {
    console.error("POST /api/contact error:", err);
    return NextResponse.json(
      { error: "Unexpected error submitting enquiry." },
      { status: 500 }
    );
  }
}
