import type { Metadata } from "next";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { CostEstimatorClient } from "@/components/estimator/CostEstimatorClient";
import { loadActivePricingConfig } from "@/lib/estimator/server-rates";
import { isSupabaseServerConfigured } from "@/lib/supabase/config";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Building Cost Estimator",
  description:
    "Calculate preliminary residential or commercial construction costs and itemised material quantities with HUTECO Infrastructure Development Private Limited.",
};

export default async function EstimatorPage() {
  const { settings, materials, source } = await loadActivePricingConfig();
  const supabaseConfigured = isSupabaseServerConfigured();

  return (
    <div className="flex min-h-screen flex-col bg-[#101110]">
      <Navbar />
      <main className="flex-1 pt-32 pb-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#7B927B]">
              Interactive Budgeting Tool
            </p>
            <h1 className="mt-3 font-serif text-4xl font-normal text-white sm:text-5xl">
              Building Cost Estimator
            </h1>
            <p className="mt-4 text-base leading-relaxed text-[#B5B8B2]">
              Estimate preliminary construction costs by built-up area and
              finish level, or calculate itemised material quantities before
              generating a downloadable PDF summary.
            </p>
          </div>

          <div className="mt-12">
            <CostEstimatorClient
              initialSettings={settings}
              initialMaterials={materials}
              rateSource={source}
              supabaseConfigured={supabaseConfigured}
            />
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
