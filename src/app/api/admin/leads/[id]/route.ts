import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminUser } from "@/lib/supabase/require-admin";

const updateLeadSchema = z.object({
  leadStatus: z.enum([
    "New",
    "Contacted",
    "Site Visit Scheduled",
    "Quotation Sent",
    "Converted",
    "Closed",
  ]),
});

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { user, serviceClient } = await requireAdminUser();
  if (!user || !serviceClient) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const body = await req.json().catch(() => null);
  const parsed = updateLeadSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid lead status" }, { status: 400 });
  }

  const { error } = await serviceClient
    .from("estimates")
    .update({ lead_status: parsed.data.leadStatus })
    .eq("id", id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}
