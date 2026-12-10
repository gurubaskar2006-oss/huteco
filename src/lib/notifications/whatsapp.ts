import { isWhatsAppConfigured } from "@/lib/supabase/config";

export interface WhatsAppSendResult {
  status: "sent" | "failed" | "not_configured";
  recipient: string | null;
  providerMessageId?: string;
  errorMessage?: string;
  retryCount: number;
}

export interface EstimateWhatsAppData {
  estimateNumber: string;
  customerName: string;
  mobileNumber: string;
  constructionLocation: string;
  grandTotal: number;
}

export async function sendEstimateWhatsAppNotification(
  data: EstimateWhatsAppData
): Promise<WhatsAppSendResult> {
  const recipient = process.env.HUTECO_WHATSAPP_RECIPIENT?.trim() || null;

  if (!isWhatsAppConfigured() || !recipient) {
    return {
      status: "not_configured",
      recipient,
      errorMessage: "WhatsApp Business API credentials are not configured.",
      retryCount: 0,
    };
  }

  const accessToken = process.env.WHATSAPP_ACCESS_TOKEN!.trim();
  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID!.trim();
  const apiVersion = process.env.WHATSAPP_API_VERSION?.trim() || "v21.0";
  const endpoint = `https://graph.facebook.com/${apiVersion}/${phoneNumberId}/messages`;

  const messageText = [
    `HUTECO New Estimate: ${data.estimateNumber}`,
    `Customer: ${data.customerName}`,
    `Mobile: ${data.mobileNumber}`,
    `Location: ${data.constructionLocation}`,
    `Estimated Total: Rs. ${data.grandTotal.toLocaleString("en-IN")}`,
  ].join("\n");

  let attempt = 0;
  const maxRetries = 2;
  let lastError = "Unknown WhatsApp API error";

  while (attempt <= maxRetries) {
    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          messaging_product: "whatsapp",
          to: recipient,
          type: "text",
          text: { body: messageText },
        }),
      });

      const body = (await res.json().catch(() => ({}))) as {
        messages?: Array<{ id?: string }>;
        error?: { message?: string };
      };

      if (res.ok) {
        return {
          status: "sent",
          recipient,
          providerMessageId: body.messages?.[0]?.id,
          retryCount: attempt,
        };
      }

      lastError = body.error?.message ?? `HTTP ${res.status}`;
      if (res.status >= 400 && res.status < 500) {
        return {
          status: "failed",
          recipient,
          errorMessage: lastError,
          retryCount: attempt,
        };
      }
    } catch (err) {
      lastError = err instanceof Error ? err.message : "Network error";
    }
    attempt += 1;
    if (attempt <= maxRetries) {
      await new Promise((r) => setTimeout(r, 400 * attempt));
    }
  }

  return {
    status: "failed",
    recipient,
    errorMessage: lastError,
    retryCount: maxRetries,
  };
}
