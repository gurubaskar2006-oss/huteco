import { NextResponse } from "next/server";
import { loadActivePricingConfig } from "@/lib/estimator/server-rates";
import { isSupabaseServerConfigured } from "@/lib/supabase/config";

export const dynamic = "force-dynamic";

export async function GET() {
  const { settings, materials, source } = await loadActivePricingConfig();

  return NextResponse.json({
    settings,
    materials,
    source,
    supabaseConfigured: isSupabaseServerConfigured(),
  });
}
