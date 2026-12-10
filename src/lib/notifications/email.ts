import { isEmailConfigured } from "@/lib/supabase/config";

export interface EmailSendResult {
  status: "sent" | "failed" | "not_configured";
  recipient: string | null;
  providerMessageId?: string;
  errorMessage?: string;
  retryCount: number;
}

export interface EstimateEmailData {
  estimateNumber: string;
  customerName: string;
  mobileNumber: string;
  constructionLocation: string;
  buildingType: string;
  builtUpArea: number;
  numberOfFloors: number;
  finishLevel: string;
  grandTotal: number;
  pdfBytes?: Uint8Array;
}

async function fetchWithRetry(
  url: string,
  init: RequestInit,
  maxRetries = 2
): Promise<{ ok: boolean; status: number; body: Record<string, unknown>; retries: number }> {
  let attempt = 0;
  let lastError = "Unknown network error";

  while (attempt <= maxRetries) {
    try {
      const res = await fetch(url, init);
      const body = (await res.json().catch(() => ({}))) as Record<string, unknown>;
      if (res.ok || (res.status >= 400 && res.status < 500)) {
        return { ok: res.ok, status: res.status, body, retries: attempt };
      }
      lastError = `HTTP ${res.status}`;
    } catch (err) {
      lastError = err instanceof Error ? err.message : "Network error";
    }
    attempt += 1;
    if (attempt <= maxRetries) {
      await new Promise((r) => setTimeout(r, 400 * attempt));
    }
  }

  return { ok: false, status: 500, body: { message: lastError }, retries: maxRetries };
}

export async function sendEstimateEmailNotification(
  data: EstimateEmailData
): Promise<EmailSendResult> {
  const recipient = process.env.HUTECO_NOTIFICATION_EMAIL?.trim() || null;

  if (!isEmailConfigured() || !recipient) {
    return {
      status: "not_configured",
      recipient,
      errorMessage: "Email provider environment variables are not configured.",
      retryCount: 0,
    };
  }

  const apiKey = process.env.EMAIL_PROVIDER_API_KEY!.trim();
  const fromAddress = process.env.EMAIL_FROM_ADDRESS!.trim();

  const htmlBody = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; color: #101110; max-width: 600px; margin: 0 auto; padding: 24px; border: 1px solid #e5e5e0;">
      <p style="font-size: 11px; letter-spacing: 0.14em; color: #7B927B; text-transform: uppercase; margin: 0 0 8px;">HUTECO Infrastructure Development Private Limited</p>
      <h2 style="margin: 0 0 16px; font-size: 20px;">New Construction Cost Estimate — ${data.estimateNumber}</h2>
      <table style="width: 100%; border-collapse: collapse; font-size: 14px;">
        <tr><td style="padding: 6px 0; color: #6e726c;">Customer Name</td><td style="padding: 6px 0; font-weight: 600;">${data.customerName}</td></tr>
        <tr><td style="padding: 6px 0; color: #6e726c;">Mobile Number</td><td style="padding: 6px 0; font-weight: 600;">${data.mobileNumber}</td></tr>
        <tr><td style="padding: 6px 0; color: #6e726c;">Location</td><td style="padding: 6px 0;">${data.constructionLocation}</td></tr>
        <tr><td style="padding: 6px 0; color: #6e726c;">Building Type</td><td style="padding: 6px 0;">${data.buildingType} (${data.finishLevel} Finish)</td></tr>
        <tr><td style="padding: 6px 0; color: #6e726c;">Built-up Area</td><td style="padding: 6px 0;">${data.builtUpArea.toLocaleString("en-IN")} sq.ft. (${data.numberOfFloors} floor(s))</td></tr>
        <tr><td style="padding: 8px 0; color: #6e726c; border-top: 1px solid #e5e5e0;">Estimated Total</td><td style="padding: 8px 0; font-weight: 700; font-size: 16px; border-top: 1px solid #e5e5e0;">Rs. ${data.grandTotal.toLocaleString("en-IN")}</td></tr>
      </table>
    </div>
  `;

  const attachments = data.pdfBytes
    ? [
        {
          filename: `${data.estimateNumber}.pdf`,
          content: Buffer.from(data.pdfBytes).toString("base64"),
        },
      ]
    : undefined;

  const result = await fetchWithRetry("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: fromAddress,
      to: [recipient],
      subject: `[HUTECO Estimate] ${data.estimateNumber} — ${data.customerName}`,
      html: htmlBody,
      ...(attachments ? { attachments } : {}),
    }),
  });

  if (!result.ok) {
    return {
      status: "failed",
      recipient,
      errorMessage: String(result.body.message ?? `Email API error (${result.status})`),
      retryCount: result.retries,
    };
  }

  return {
    status: "sent",
    recipient,
    providerMessageId: result.body.id ? String(result.body.id) : undefined,
    retryCount: result.retries,
  };
}
