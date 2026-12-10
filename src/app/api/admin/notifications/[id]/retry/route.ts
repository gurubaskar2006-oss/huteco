import { NextRequest, NextResponse } from "next/server";
import { requireAdminUser } from "@/lib/supabase/require-admin";
import { sendEstimateEmailNotification } from "@/lib/notifications/email";
import { sendEstimateWhatsAppNotification } from "@/lib/notifications/whatsapp";

export async function POST(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { user, serviceClient } = await requireAdminUser();
  if (!user || !serviceClient) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;

  const { data: log, error } = await serviceClient
    .from("notification_logs")
    .select(
      "*, estimates(estimate_number, building_type, built_up_area, number_of_floors, finish_level, grand_total, customers(full_name, mobile_number, construction_location))"
    )
    .eq("id", id)
    .single();

  if (error || !log || !log.estimates) {
    return NextResponse.json(
      { error: "Notification record not found" },
      { status: 404 }
    );
  }

  const est = log.estimates as {
    estimate_number: string;
    building_type: string;
    built_up_area: number;
    number_of_floors: number;
    finish_level: string;
    grand_total: number;
    customers: {
      full_name: string;
      mobile_number: string;
      construction_location: string;
    };
  };

  if (log.notification_type === "email") {
    const res = await sendEstimateEmailNotification({
      estimateNumber: est.estimate_number,
      customerName: est.customers.full_name,
      mobileNumber: est.customers.mobile_number,
      constructionLocation: est.customers.construction_location,
      buildingType: est.building_type,
      builtUpArea: Number(est.built_up_area),
      numberOfFloors: Number(est.number_of_floors),
      finishLevel: est.finish_level,
      grandTotal: Number(est.grand_total),
    });

    await serviceClient
      .from("notification_logs")
      .update({
        status: res.status,
        recipient: res.recipient,
        provider_message_id: res.providerMessageId ?? null,
        error_message: res.errorMessage ?? null,
        retry_count: Number(log.retry_count || 0) + 1,
        sent_at: res.status === "sent" ? new Date().toISOString() : null,
      })
      .eq("id", id);

    return NextResponse.json({ status: res.status, error: res.errorMessage });
  }

  const res = await sendEstimateWhatsAppNotification({
    estimateNumber: est.estimate_number,
    customerName: est.customers.full_name,
    mobileNumber: est.customers.mobile_number,
    constructionLocation: est.customers.construction_location,
    grandTotal: Number(est.grand_total),
  });

  await serviceClient
    .from("notification_logs")
    .update({
      status: res.status,
      recipient: res.recipient,
      provider_message_id: res.providerMessageId ?? null,
      error_message: res.errorMessage ?? null,
      retry_count: Number(log.retry_count || 0) + 1,
      sent_at: res.status === "sent" ? new Date().toISOString() : null,
    })
    .eq("id", id);

  return NextResponse.json({ status: res.status, error: res.errorMessage });
}
