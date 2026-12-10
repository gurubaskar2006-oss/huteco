import { createServiceRoleClient } from "@/lib/supabase/admin";
import { EstimateEmailData, sendEstimateEmailNotification } from "./email";
import { sendEstimateWhatsAppNotification } from "./whatsapp";

/**
 * Dispatches Email and WhatsApp notifications independently after an estimate is saved.
 * Never throws or rolls back a saved estimate. Updates `notification_logs` with final status.
 */
export async function dispatchEstimateNotifications(
  estimateId: string,
  payload: EstimateEmailData
): Promise<void> {
  const supabase = createServiceRoleClient();
  if (!supabase) return;

  const [emailResult, whatsappResult] = await Promise.allSettled([
    sendEstimateEmailNotification(payload),
    sendEstimateWhatsAppNotification({
      estimateNumber: payload.estimateNumber,
      customerName: payload.customerName,
      mobileNumber: payload.mobileNumber,
      constructionLocation: payload.constructionLocation,
      grandTotal: payload.grandTotal,
    }),
  ]);

  if (emailResult.status === "fulfilled") {
    const r = emailResult.value;
    await supabase
      .from("notification_logs")
      .update({
        status: r.status,
        recipient: r.recipient,
        provider_message_id: r.providerMessageId ?? null,
        error_message: r.errorMessage ?? null,
        retry_count: r.retryCount,
        sent_at: r.status === "sent" ? new Date().toISOString() : null,
      })
      .eq("estimate_id", estimateId)
      .eq("notification_type", "email");
  }

  if (whatsappResult.status === "fulfilled") {
    const r = whatsappResult.value;
    await supabase
      .from("notification_logs")
      .update({
        status: r.status,
        recipient: r.recipient,
        provider_message_id: r.providerMessageId ?? null,
        error_message: r.errorMessage ?? null,
        retry_count: r.retryCount,
        sent_at: r.status === "sent" ? new Date().toISOString() : null,
      })
      .eq("estimate_id", estimateId)
      .eq("notification_type", "whatsapp");
  }
}
