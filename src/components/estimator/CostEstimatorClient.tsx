"use client";

import { useState, useMemo, FormEvent } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Download,
  Printer,
  MessageCircle,
  Phone,
  AlertTriangle,
  Loader2,
  SlidersHorizontal,
  FileText,
} from "lucide-react";
import {
  BuildingType,
  CalculatedEstimateResult,
  EstimateSetting,
  EstimatorInputs,
  FinishLevel,
  MaterialPriceConfig,
} from "@/lib/estimator/types";
import {
  calculateEstimate,
  createDefaultDetailedInputs,
} from "@/lib/estimator/calculations";
import { validateIndianMobile } from "@/lib/validation/estimate";
import { COMPANY_INFO, getWhatsAppContactUrl } from "@/config/company";

interface CostEstimatorClientProps {
  initialSettings: EstimateSetting[];
  initialMaterials: MaterialPriceConfig[];
  rateSource: "database" | "demo";
  supabaseConfigured: boolean;
}

const STEPS = [
  { id: 1, label: "Building Details" },
  { id: 2, label: "Quick Estimate" },
  { id: 3, label: "Material Breakdown" },
  { id: 4, label: "Summary & Save" },
] as const;

function formatCurrency(val: number): string {
  return `₹${val.toLocaleString("en-IN", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  })}`;
}

export function CostEstimatorClient({
  initialSettings,
  initialMaterials,
  rateSource,
  supabaseConfigured,
}: CostEstimatorClientProps) {
  const [step, setStep] = useState<number>(1);
  const [inputs, setInputs] = useState<EstimatorInputs>({
    buildingType: "Residential",
    builtUpArea: 1200,
    numberOfFloors: 1,
    finishLevel: "Standard",
    additionalRequirements: "",
    detailed: createDefaultDetailedInputs(1200),
  });

  // Customer Details (Step 4)
  const [fullName, setFullName] = useState("");
  const [mobileNumber, setMobileNumber] = useState("");
  const [constructionLocation, setConstructionLocation] = useState("");
  const [email, setEmail] = useState("");
  const [consentGiven, setConsentGiven] = useState(false);
  const [honeypot, setHoneypot] = useState("");

  // Submission state
  const [idempotencyKey, setIdempotencyKey] = useState<string>(() =>
    typeof crypto !== "undefined" && crypto.randomUUID
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random()}`
  );
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [savedResult, setSavedResult] = useState<{
    estimateNumber: string;
    createdAt: string;
    calculated: CalculatedEstimateResult;
    pdfBase64: string;
    notifications: { email: string; whatsapp: string };
  } | null>(null);

  const preview = useMemo(
    () => calculateEstimate(inputs, initialSettings, initialMaterials),
    [inputs, initialSettings, initialMaterials]
  );

  const updateBuiltUpArea = (area: number) => {
    const safeArea = Math.max(0, area);
    setInputs((prev) => ({
      ...prev,
      builtUpArea: safeArea,
      detailed: prev.detailed.enabled
        ? prev.detailed
        : createDefaultDetailedInputs(safeArea || 1200),
    }));
  };

  const toggleDetailedMode = (enabled: boolean) => {
    setInputs((prev) => ({
      ...prev,
      detailed: {
        ...(enabled
          ? createDefaultDetailedInputs(prev.builtUpArea || 1200)
          : prev.detailed),
        enabled,
      },
    }));
  };

  const handleDownloadPdf = () => {
    if (!savedResult?.pdfBase64) return;
    const binary = atob(savedResult.pdfBase64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    const blob = new Blob([bytes], { type: "application/pdf" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${savedResult.estimateNumber}.pdf`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const handlePrintPdf = () => {
    if (!savedResult?.pdfBase64) {
      window.print();
      return;
    }
    const binary = atob(savedResult.pdfBase64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    const blob = new Blob([bytes], { type: "application/pdf" });
    const url = URL.createObjectURL(blob);
    window.open(url, "_blank", "noopener,noreferrer");
  };

  const handleReset = () => {
    setSavedResult(null);
    setSubmitError(null);
    setStep(1);
    setIdempotencyKey(
      typeof crypto !== "undefined" && crypto.randomUUID
        ? crypto.randomUUID()
        : `${Date.now()}-${Math.random()}`
    );
  };

  const handleSubmitEstimate = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    const phoneCheck = validateIndianMobile(mobileNumber);
    if (!phoneCheck.valid) {
      setSubmitError(phoneCheck.message || "Please enter a valid mobile number.");
      return;
    }

    setSubmitting(true);

    try {
      const res = await fetch("/api/estimates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          idempotencyKey,
          websiteHoneypot: honeypot,
          estimator: inputs,
          customer: {
            fullName,
            mobileNumber: phoneCheck.normalized,
            constructionLocation,
            email,
            consentGiven,
          },
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        const firstFieldError = data.issues
          ? Object.values(data.issues).flat().find(Boolean)
          : null;
        setSubmitError(
          (typeof firstFieldError === "string" && firstFieldError) ||
            data.error ||
            "Could not save your estimate. Please check your details and try again."
        );
        return;
      }

      setSavedResult({
        estimateNumber: data.estimateNumber,
        createdAt: data.createdAt,
        calculated: data.calculated,
        pdfBase64: data.pdfBase64,
        notifications: data.notifications,
      });
    } catch {
      setSubmitError(
        "Network error while saving your estimate. Your inputs are preserved—please retry safely."
      );
    } finally {
      setSubmitting(false);
    }
  };

  // --- Saved Success View ---
  if (savedResult) {
    return (
      <div className="mx-auto max-w-4xl rounded-3xl border border-[#101110]/10 bg-white p-7 shadow-[0_24px_60px_-24px_rgba(16,17,16,0.16)] sm:p-12">
        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#DCE5D9] text-[#5B705B]">
            <CheckCircle2 className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#7B927B]">
              Estimate Saved Successfully
            </p>
            <h2 className="mt-1 font-serif text-3xl font-normal text-[#101110]">
              {savedResult.estimateNumber}
            </h2>
            <p className="mt-2 text-sm text-[#6C706A]">
              Prepared for <span className="font-medium text-[#101110]">{fullName}</span> ({constructionLocation}) on{" "}
              {new Date(savedResult.createdAt).toLocaleDateString("en-IN", {
                day: "2-digit",
                month: "short",
                year: "numeric",
              })}
              .
            </p>
          </div>
        </div>

        <div className="mt-8 grid gap-4 rounded-2xl bg-[#F5F5F2] p-6 sm:grid-cols-3">
          <div>
            <p className="text-xs text-[#6C706A]">Specification</p>
            <p className="mt-1 text-sm font-semibold text-[#101110]">
              {inputs.buildingType} · {inputs.finishLevel}
            </p>
            <p className="text-xs text-[#6C706A]">
              {inputs.builtUpArea.toLocaleString("en-IN")} sq.ft. ·{" "}
              {inputs.numberOfFloors} floor(s)
            </p>
          </div>
          <div>
            <p className="text-xs text-[#6C706A]">Quick Benchmark</p>
            <p className="mt-1 text-sm font-semibold text-[#101110]">
              {formatCurrency(savedResult.calculated.quickEstimateTotal)}
            </p>
            <p className="text-xs text-[#6C706A]">
              @ {formatCurrency(savedResult.calculated.quickEstimateRate)}/sq.ft.
            </p>
          </div>
          <div>
            <p className="text-xs text-[#6C706A]">Total Estimated Cost</p>
            <p className="mt-1 text-xl font-semibold text-[#101110]">
              {formatCurrency(savedResult.calculated.grandTotal)}
            </p>
            <p className="text-xs text-[#7B927B]">
              Valid for {savedResult.calculated.validityDays} days
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="mt-8 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={handleDownloadPdf}
            className="inline-flex items-center gap-2 rounded-full bg-[#101110] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#1B1D1B]"
          >
            <Download className="h-4 w-4 text-[#DCE5D9]" />
            <span>Download Estimate PDF</span>
          </button>

          <button
            type="button"
            onClick={handlePrintPdf}
            className="inline-flex items-center gap-2 rounded-full border border-[#101110]/15 bg-white px-5 py-3 text-sm font-medium text-[#101110] transition-colors hover:bg-[#F5F5F2]"
          >
            <Printer className="h-4 w-4" />
            <span>Print Estimate</span>
          </button>

          <a
            href={getWhatsAppContactUrl(
              `Hello HUTECO, I have generated Construction Cost Estimate ${savedResult.estimateNumber} for ${inputs.builtUpArea} sq.ft. (${inputs.buildingType}, ${inputs.finishLevel} finish) at ${constructionLocation}. I would like to request a detailed quotation.`
            )}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full bg-[#DCE5D9] px-5 py-3 text-sm font-semibold text-[#101110] transition-colors hover:bg-[#c8d8c3]"
          >
            <MessageCircle className="h-4 w-4 text-[#5B705B]" />
            <span>Request Detailed Quotation on WhatsApp</span>
          </a>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[#101110]/10 pt-6 text-xs text-[#6C706A]">
          <div className="flex flex-wrap items-center gap-4">
            <a
              href={`tel:+91${COMPANY_INFO.phones[0].raw}`}
              className="inline-flex items-center gap-1.5 font-medium text-[#101110] hover:underline"
            >
              <Phone className="h-3.5 w-3.5 text-[#7B927B]" />
              <span>Call {COMPANY_INFO.phones[0].raw}</span>
            </a>
            <Link href="/" className="font-medium text-[#101110] hover:underline">
              Return to Website
            </Link>
          </div>
          <button
            type="button"
            onClick={handleReset}
            className="font-medium text-[#6C706A] underline underline-offset-4 hover:text-[#101110]"
          >
            Create Another Estimate
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl">
      {/* Demo / Development Notices */}
      {preview.isDemoPricing && (
        <div className="mb-6 flex items-start gap-3 rounded-2xl border border-[#7B927B]/40 bg-[#DCE5D9]/55 p-4 text-sm text-[#101110]">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#5B705B]" />
          <div>
            <p className="font-semibold">
              Sample Demo Rates Active ({rateSource === "demo" ? "Development Preview" : "Demo Flagged"})
            </p>
            <p className="mt-0.5 text-xs text-[#4A4E48]">
              The per-sq.ft. and material unit rates shown here are sample
              values for estimation testing only and are not official HUTECO
              prices. Authorised staff can configure live rates in the Admin
              Dashboard.
            </p>
          </div>
        </div>
      )}

      {!supabaseConfigured && (
        <div className="mb-6 flex items-start gap-3 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-xs text-amber-950">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
          <div>
            <p className="font-semibold">Database Persistence Not Configured</p>
            <p className="mt-0.5">
              You can preview all calculations here, but saving an official
              estimate requires Supabase environment variables in{" "}
              <code>.env.local</code>.
            </p>
          </div>
        </div>
      )}

      {/* Progress Indicator */}
      <div className="mb-8 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        {STEPS.map((s) => {
          const active = step === s.id;
          const completed = step > s.id;
          return (
            <button
              key={s.id}
              type="button"
              onClick={() => setStep(s.id)}
              className={`flex items-center gap-3 rounded-2xl border px-4 py-3 text-left transition-all ${
                active
                  ? "border-[#101110] bg-[#101110] text-white shadow-sm"
                  : completed
                  ? "border-[#7B927B]/40 bg-[#DCE5D9]/55 text-[#101110]"
                  : "border-[#101110]/10 bg-white/75 text-[#6C706A] hover:bg-white"
              }`}
            >
              <span
                className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${
                  active
                    ? "bg-white text-[#101110]"
                    : completed
                    ? "bg-[#7B927B] text-white"
                    : "bg-[#101110]/8 text-[#6C706A]"
                }`}
              >
                {s.id}
              </span>
              <span className="text-xs font-medium sm:text-sm">{s.label}</span>
            </button>
          );
        })}
      </div>

      {/* Main Step Container */}
      <div className="rounded-3xl border border-[#101110]/10 bg-white p-6 shadow-[0_24px_60px_-28px_rgba(16,17,16,0.14)] sm:p-10">
        {/* STEP 1 — BUILDING DETAILS */}
        {step === 1 && (
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#7B927B]">
              Step 01 — Building Details
            </p>
            <h2 className="mt-2 font-serif text-2xl font-normal text-[#101110] sm:text-3xl">
              Define your project parameters
            </h2>

            <div className="mt-8 grid gap-6 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium uppercase tracking-wider text-[#6C706A]">
                  Building Type
                </label>
                <div className="mt-2.5 grid grid-cols-3 gap-2">
                  {(["Residential", "Commercial", "Other"] as BuildingType[]).map(
                    (type) => (
                      <button
                        key={type}
                        type="button"
                        onClick={() =>
                          setInputs((prev) => ({ ...prev, buildingType: type }))
                        }
                        className={`rounded-xl border px-3 py-3 text-sm font-medium transition-colors ${
                          inputs.buildingType === type
                            ? "border-[#101110] bg-[#101110] text-white"
                            : "border-[#101110]/15 bg-[#F5F5F2]/60 text-[#101110] hover:bg-[#F5F5F2]"
                        }`}
                      >
                        {type}
                      </button>
                    )
                  )}
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium uppercase tracking-wider text-[#6C706A]">
                  Finish Level
                </label>
                <div className="mt-2.5 grid grid-cols-3 gap-2">
                  {(["Basic", "Standard", "Premium"] as FinishLevel[]).map(
                    (level) => (
                      <button
                        key={level}
                        type="button"
                        onClick={() =>
                          setInputs((prev) => ({ ...prev, finishLevel: level }))
                        }
                        className={`rounded-xl border px-3 py-3 text-sm font-medium transition-colors ${
                          inputs.finishLevel === level
                            ? "border-[#101110] bg-[#101110] text-white"
                            : "border-[#101110]/15 bg-[#F5F5F2]/60 text-[#101110] hover:bg-[#F5F5F2]"
                        }`}
                      >
                        {level}
                      </button>
                    )
                  )}
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium uppercase tracking-wider text-[#6C706A]">
                  Built-up Area (Sq.Ft.) *
                </label>
                <input
                  type="number"
                  min={100}
                  max={1000000}
                  value={inputs.builtUpArea || ""}
                  onChange={(e) => updateBuiltUpArea(Number(e.target.value))}
                  className="mt-2 w-full rounded-xl border border-[#101110]/15 bg-[#F5F5F2]/50 px-4 py-3 text-base font-medium text-[#101110] outline-none focus:border-[#7B927B]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium uppercase tracking-wider text-[#6C706A]">
                  Number of Floors *
                </label>
                <input
                  type="number"
                  min={1}
                  max={100}
                  value={inputs.numberOfFloors || ""}
                  onChange={(e) =>
                    setInputs((prev) => ({
                      ...prev,
                      numberOfFloors: Math.max(1, Number(e.target.value) || 1),
                    }))
                  }
                  className="mt-2 w-full rounded-xl border border-[#101110]/15 bg-[#F5F5F2]/50 px-4 py-3 text-base font-medium text-[#101110] outline-none focus:border-[#7B927B]"
                />
              </div>
            </div>

            <div className="mt-6">
              <label className="block text-xs font-medium uppercase tracking-wider text-[#6C706A]">
                Additional Requirements (Optional)
              </label>
              <textarea
                rows={3}
                value={inputs.additionalRequirements}
                onChange={(e) =>
                  setInputs((prev) => ({
                    ...prev,
                    additionalRequirements: e.target.value,
                  }))
                }
                placeholder="e.g., Rainwater harvesting, compound wall, waterproofing upgrade, lift shaft provision..."
                className="mt-2 w-full rounded-xl border border-[#101110]/15 bg-[#F5F5F2]/50 px-4 py-3 text-sm text-[#101110] outline-none focus:border-[#7B927B]"
              />
            </div>

            <div className="mt-8 flex justify-end">
              <button
                type="button"
                disabled={!inputs.builtUpArea || inputs.builtUpArea < 100}
                onClick={() => setStep(2)}
                className="inline-flex items-center gap-2 rounded-full bg-[#101110] px-7 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-[#1B1D1B] disabled:opacity-50"
              >
                <span>View Quick Estimate</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 2 — QUICK ESTIMATE */}
        {step === 2 && (
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#7B927B]">
              Step 02 — Quick Estimate
            </p>
            <h2 className="mt-2 font-serif text-2xl font-normal text-[#101110] sm:text-3xl">
              Preliminary construction benchmark
            </h2>

            <div className="mt-8 rounded-2xl bg-[#101110] p-7 text-white sm:p-9">
              <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
                <div>
                  <p className="text-xs uppercase tracking-[0.16em] text-[#DCE5D9]">
                    Estimated Quick Total{" "}
                    {preview.isDemoPricing ? "(Sample Demo Rate)" : ""}
                  </p>
                  <p className="mt-2 font-serif text-4xl font-normal sm:text-5xl">
                    {formatCurrency(preview.quickEstimateTotal)}
                  </p>
                </div>
                <div className="text-sm text-[#8A8D88]">
                  <p>
                    Rate: {formatCurrency(preview.quickEstimateRate)} / sq.ft.
                  </p>
                  <p className="mt-1">
                    Formula: {inputs.builtUpArea.toLocaleString("en-IN")} sq.ft. ×{" "}
                    {formatCurrency(preview.quickEstimateRate)}
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-6 grid gap-4 sm:grid-cols-4">
              {[
                { label: "Building Type", value: inputs.buildingType },
                {
                  label: "Built-up Area",
                  value: `${inputs.builtUpArea.toLocaleString("en-IN")} sq.ft.`,
                },
                { label: "Floors", value: String(inputs.numberOfFloors) },
                { label: "Finish Level", value: inputs.finishLevel },
              ].map((item) => (
                <div
                  key={item.label}
                  className="rounded-2xl border border-[#101110]/10 bg-[#F5F5F2]/70 p-4"
                >
                  <p className="text-xs text-[#6C706A]">{item.label}</p>
                  <p className="mt-1 text-base font-semibold text-[#101110]">
                    {item.value}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-8 flex flex-col justify-between gap-3 sm:flex-row">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="inline-flex items-center justify-center gap-2 rounded-full border border-[#101110]/15 px-6 py-3 text-sm font-medium text-[#101110] hover:bg-[#F5F5F2]"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Edit Building Details</span>
              </button>

              <div className="flex flex-col gap-3 sm:flex-row">
                <button
                  type="button"
                  onClick={() => {
                    toggleDetailedMode(true);
                    setStep(3);
                  }}
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-[#101110] bg-white px-6 py-3 text-sm font-semibold text-[#101110] hover:bg-[#F5F5F2]"
                >
                  <SlidersHorizontal className="h-4 w-4 text-[#7B927B]" />
                  <span>Calculate Detailed Materials</span>
                </button>
                <button
                  type="button"
                  onClick={() => setStep(4)}
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-[#101110] px-7 py-3 text-sm font-semibold text-white hover:bg-[#1B1D1B]"
                >
                  <span>Proceed to Summary</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* STEP 3 — DETAILED MATERIAL ESTIMATOR */}
        {step === 3 && (
          <div>
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#7B927B]">
                  Step 03 — Detailed Material Estimator
                </p>
                <h2 className="mt-2 font-serif text-2xl font-normal text-[#101110] sm:text-3xl">
                  Quantity & material breakdown
                </h2>
              </div>

              <label className="inline-flex cursor-pointer items-center gap-2.5 rounded-full border border-[#101110]/15 bg-[#F5F5F2] px-4 py-2 text-xs font-semibold text-[#101110]">
                <input
                  type="checkbox"
                  checked={inputs.detailed.enabled}
                  onChange={(e) => toggleDetailedMode(e.target.checked)}
                  className="h-4 w-4 accent-[#101110]"
                />
                <span>Include Detailed Material Breakdown</span>
              </label>
            </div>

            {!inputs.detailed.enabled ? (
              <div className="mt-8 rounded-2xl border border-dashed border-[#101110]/20 bg-[#F5F5F2]/50 p-8 text-center">
                <p className="text-sm text-[#6C706A]">
                  Detailed material calculation is currently off. Enable it
                  above to compute bricks, cement, sand, aggregate, steel, tiles,
                  and paint quantities, or continue with the quick estimate.
                </p>
              </div>
            ) : (
              <div className="mt-8 space-y-8">
                {/* Brick Masonry Inputs */}
                <div className="rounded-2xl border border-[#101110]/10 bg-[#F5F5F2]/60 p-5 sm:p-6">
                  <h3 className="text-sm font-semibold uppercase tracking-wider text-[#101110]">
                    1. Brick Masonry & Mortar Inputs
                  </h3>
                  <div className="mt-4 grid gap-4 sm:grid-cols-3 lg:grid-cols-4">
                    <div>
                      <label className="text-xs text-[#6C706A]">Wall Length (ft)</label>
                      <input
                        type="number"
                        min={0}
                        value={inputs.detailed.wallLengthFt}
                        onChange={(e) =>
                          setInputs((p) => ({
                            ...p,
                            detailed: { ...p.detailed, wallLengthFt: Number(e.target.value) || 0 },
                          }))
                        }
                        className="mt-1 w-full rounded-lg border border-[#101110]/15 bg-white px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="text-xs text-[#6C706A]">Wall Height (ft)</label>
                      <input
                        type="number"
                        min={1}
                        value={inputs.detailed.wallHeightFt}
                        onChange={(e) =>
                          setInputs((p) => ({
                            ...p,
                            detailed: { ...p.detailed, wallHeightFt: Number(e.target.value) || 1 },
                          }))
                        }
                        className="mt-1 w-full rounded-lg border border-[#101110]/15 bg-white px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="text-xs text-[#6C706A]">Wall Thickness</label>
                      <select
                        value={inputs.detailed.wallThicknessIn}
                        onChange={(e) =>
                          setInputs((p) => ({
                            ...p,
                            detailed: {
                              ...p.detailed,
                              wallThicknessIn: Number(e.target.value) === 4.5 ? 4.5 : 9,
                            },
                          }))
                        }
                        className="mt-1 w-full rounded-lg border border-[#101110]/15 bg-white px-3 py-2 text-sm"
                      >
                        <option value={9}>9 inch (Full Brick)</option>
                        <option value={4.5}>4.5 inch (Partition)</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-xs text-[#6C706A]">Door/Window Openings (sq.ft.)</label>
                      <input
                        type="number"
                        min={0}
                        value={inputs.detailed.openingsAreaSqft}
                        onChange={(e) =>
                          setInputs((p) => ({
                            ...p,
                            detailed: { ...p.detailed, openingsAreaSqft: Number(e.target.value) || 0 },
                          }))
                        }
                        className="mt-1 w-full rounded-lg border border-[#101110]/15 bg-white px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="text-xs text-[#6C706A]">Brick Size (L×W×H mm)</label>
                      <div className="mt-1 grid grid-cols-3 gap-1">
                        <input
                          type="number"
                          value={inputs.detailed.brickLengthMm}
                          onChange={(e) =>
                            setInputs((p) => ({
                              ...p,
                              detailed: { ...p.detailed, brickLengthMm: Number(e.target.value) || 230 },
                            }))
                          }
                          className="rounded-lg border border-[#101110]/15 bg-white px-2 py-2 text-xs"
                        />
                        <input
                          type="number"
                          value={inputs.detailed.brickWidthMm}
                          onChange={(e) =>
                            setInputs((p) => ({
                              ...p,
                              detailed: { ...p.detailed, brickWidthMm: Number(e.target.value) || 110 },
                            }))
                          }
                          className="rounded-lg border border-[#101110]/15 bg-white px-2 py-2 text-xs"
                        />
                        <input
                          type="number"
                          value={inputs.detailed.brickHeightMm}
                          onChange={(e) =>
                            setInputs((p) => ({
                              ...p,
                              detailed: { ...p.detailed, brickHeightMm: Number(e.target.value) || 75 },
                            }))
                          }
                          className="rounded-lg border border-[#101110]/15 bg-white px-2 py-2 text-xs"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="text-xs text-[#6C706A]">Mortar Joint (mm)</label>
                      <input
                        type="number"
                        min={0}
                        max={30}
                        value={inputs.detailed.mortarJointMm}
                        onChange={(e) =>
                          setInputs((p) => ({
                            ...p,
                            detailed: { ...p.detailed, mortarJointMm: Number(e.target.value) || 0 },
                          }))
                        }
                        className="mt-1 w-full rounded-lg border border-[#101110]/15 bg-white px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="text-xs text-[#6C706A]">Brick Wastage (%)</label>
                      <input
                        type="number"
                        min={0}
                        max={25}
                        value={inputs.detailed.brickWastagePct}
                        onChange={(e) =>
                          setInputs((p) => ({
                            ...p,
                            detailed: { ...p.detailed, brickWastagePct: Number(e.target.value) || 0 },
                          }))
                        }
                        className="mt-1 w-full rounded-lg border border-[#101110]/15 bg-white px-3 py-2 text-sm"
                      />
                    </div>
                  </div>
                </div>

                {/* Concrete, Plaster, Flooring, Paint */}
                <div className="rounded-2xl border border-[#101110]/10 bg-[#F5F5F2]/60 p-5 sm:p-6">
                  <h3 className="text-sm font-semibold uppercase tracking-wider text-[#101110]">
                    2. Concrete, Plastering & Finishing Scope
                  </h3>
                  <p className="mt-1 text-xs text-[#6C706A]">
                    Cement and sand are computed separately for concrete, masonry
                    mortar, plastering, and flooring bedding.
                  </p>
                  <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
                    <div>
                      <label className="text-xs text-[#6C706A]">Concrete Volume (Cu.Ft)</label>
                      <input
                        type="number"
                        min={0}
                        value={inputs.detailed.concreteVolumeCuft}
                        onChange={(e) =>
                          setInputs((p) => ({
                            ...p,
                            detailed: { ...p.detailed, concreteVolumeCuft: Number(e.target.value) || 0 },
                          }))
                        }
                        className="mt-1 w-full rounded-lg border border-[#101110]/15 bg-white px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="text-xs text-[#6C706A]">Plaster Area (sq.ft.)</label>
                      <input
                        type="number"
                        min={0}
                        value={inputs.detailed.plasterAreaSqft}
                        onChange={(e) =>
                          setInputs((p) => ({
                            ...p,
                            detailed: { ...p.detailed, plasterAreaSqft: Number(e.target.value) || 0 },
                          }))
                        }
                        className="mt-1 w-full rounded-lg border border-[#101110]/15 bg-white px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="text-xs text-[#6C706A]">Plaster Thickness (mm)</label>
                      <input
                        type="number"
                        min={6}
                        max={30}
                        value={inputs.detailed.plasterThicknessMm}
                        onChange={(e) =>
                          setInputs((p) => ({
                            ...p,
                            detailed: { ...p.detailed, plasterThicknessMm: Number(e.target.value) || 12 },
                          }))
                        }
                        className="mt-1 w-full rounded-lg border border-[#101110]/15 bg-white px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="text-xs text-[#6C706A]">Tile / Flooring (sq.ft.)</label>
                      <input
                        type="number"
                        min={0}
                        value={inputs.detailed.tileAreaSqft}
                        onChange={(e) =>
                          setInputs((p) => ({
                            ...p,
                            detailed: { ...p.detailed, tileAreaSqft: Number(e.target.value) || 0 },
                          }))
                        }
                        className="mt-1 w-full rounded-lg border border-[#101110]/15 bg-white px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="text-xs text-[#6C706A]">Paint Area (sq.ft.)</label>
                      <input
                        type="number"
                        min={0}
                        value={inputs.detailed.paintAreaSqft}
                        onChange={(e) =>
                          setInputs((p) => ({
                            ...p,
                            detailed: { ...p.detailed, paintAreaSqft: Number(e.target.value) || 0 },
                          }))
                        }
                        className="mt-1 w-full rounded-lg border border-[#101110]/15 bg-white px-3 py-2 text-sm"
                      />
                    </div>
                  </div>
                </div>

                {/* Steel & Other Work */}
                <div className="rounded-2xl border border-[#101110]/10 bg-[#F5F5F2]/60 p-5 sm:p-6">
                  <h3 className="text-sm font-semibold uppercase tracking-wider text-[#101110]">
                    3. Structural Steel & Other Work
                  </h3>
                  <p className="mt-1 text-xs text-[#6C706A]">
                    Structural steel cannot be determined exactly from built-up
                    area alone. Use a rough budgeting allowance or enter the
                    quantity from structural engineer-approved drawings.
                  </p>
                  <div className="mt-4 grid gap-4 sm:grid-cols-3">
                    <div>
                      <label className="text-xs text-[#6C706A]">Steel Input Mode</label>
                      <select
                        value={inputs.detailed.steelInputMode}
                        onChange={(e) =>
                          setInputs((p) => ({
                            ...p,
                            detailed: {
                              ...p.detailed,
                              steelInputMode:
                                e.target.value === "manual" ? "manual" : "allowance",
                            },
                          }))
                        }
                        className="mt-1 w-full rounded-lg border border-[#101110]/15 bg-white px-3 py-2 text-sm"
                      >
                        <option value="allowance">Rough Budgeting Allowance (~3.5 kg/sq.ft.)</option>
                        <option value="manual">Manual Engineer Quantity (Kg)</option>
                      </select>
                    </div>
                    {inputs.detailed.steelInputMode === "manual" && (
                      <div>
                        <label className="text-xs text-[#6C706A]">Steel Quantity (Kg)</label>
                        <input
                          type="number"
                          min={0}
                          value={inputs.detailed.steelManualKg}
                          onChange={(e) =>
                            setInputs((p) => ({
                              ...p,
                              detailed: { ...p.detailed, steelManualKg: Number(e.target.value) || 0 },
                            }))
                          }
                          className="mt-1 w-full rounded-lg border border-[#101110]/15 bg-white px-3 py-2 text-sm"
                        />
                      </div>
                    )}
                    <div>
                      <label className="text-xs text-[#6C706A]">Other Construction Work (₹)</label>
                      <input
                        type="number"
                        min={0}
                        value={inputs.detailed.otherWorkCost}
                        onChange={(e) =>
                          setInputs((p) => ({
                            ...p,
                            detailed: { ...p.detailed, otherWorkCost: Number(e.target.value) || 0 },
                          }))
                        }
                        className="mt-1 w-full rounded-lg border border-[#101110]/15 bg-white px-3 py-2 text-sm"
                      />
                    </div>
                  </div>
                </div>

                {/* Live Calculated Materials Table */}
                <div className="overflow-x-auto rounded-2xl border border-[#101110]/10">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-[#101110] text-xs uppercase tracking-wider text-white">
                      <tr>
                        <th className="px-4 py-3">Material</th>
                        <th className="px-4 py-3">Quantity</th>
                        <th className="px-4 py-3">Unit Rate</th>
                        <th className="px-4 py-3 text-right">Estimated Cost</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#101110]/10 bg-white">
                      {preview.items.map((item) => (
                        <tr key={item.itemName}>
                          <td className="px-4 py-3">
                            <p className="font-medium text-[#101110]">{item.itemName}</p>
                            <p className="text-xs text-[#6C706A]">{item.calculationNotes}</p>
                          </td>
                          <td className="whitespace-nowrap px-4 py-3 font-medium">
                            {item.quantity.toLocaleString("en-IN")} {item.unit}
                          </td>
                          <td className="whitespace-nowrap px-4 py-3 text-[#6C706A]">
                            ₹{item.unitPrice.toLocaleString("en-IN")}/{item.unit}
                          </td>
                          <td className="whitespace-nowrap px-4 py-3 text-right font-semibold text-[#101110]">
                            {formatCurrency(item.totalCost)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            <div className="mt-8 flex justify-between gap-3">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="inline-flex items-center gap-2 rounded-full border border-[#101110]/15 px-6 py-3 text-sm font-medium text-[#101110] hover:bg-[#F5F5F2]"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Back</span>
              </button>
              <button
                type="button"
                onClick={() => setStep(4)}
                className="inline-flex items-center gap-2 rounded-full bg-[#101110] px-7 py-3 text-sm font-semibold text-white hover:bg-[#1B1D1B]"
              >
                <span>Review Summary & Save</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 4 — SUMMARY & CUSTOMER SUBMISSION */}
        {step === 4 && (
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#7B927B]">
              Step 04 — Estimate Summary & Submission
            </p>
            <h2 className="mt-2 font-serif text-2xl font-normal text-[#101110] sm:text-3xl">
              Review estimate & generate PDF
            </h2>

            {/* Clean Financial Summary */}
            <div className="mt-7 grid gap-6 lg:grid-cols-12">
              <div className="space-y-4 lg:col-span-6">
                <div className="rounded-2xl border border-[#101110]/10 bg-[#F5F5F2]/80 p-6">
                  <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#6C706A]">
                    Cost Breakdown
                  </h3>
                  <dl className="mt-4 space-y-3 text-sm">
                    <div className="flex justify-between">
                      <dt className="text-[#6C706A]">
                        Construction Benchmark ({inputs.builtUpArea.toLocaleString("en-IN")} sq.ft.)
                      </dt>
                      <dd className="font-medium text-[#101110]">
                        {formatCurrency(preview.quickEstimateTotal)}
                      </dd>
                    </div>
                    {inputs.detailed.enabled && (
                      <div className="flex justify-between">
                        <dt className="text-[#6C706A]">Detailed Materials Subtotal</dt>
                        <dd className="font-medium text-[#101110]">
                          {formatCurrency(preview.detailedMaterialsTotal)}
                        </dd>
                      </div>
                    )}
                    <div className="flex justify-between">
                      <dt className="text-[#6C706A]">Estimated Labour Allowance</dt>
                      <dd className="font-medium text-[#101110]">
                        {formatCurrency(preview.labourCost)}
                      </dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-[#6C706A]">Other Charges & Supervision</dt>
                      <dd className="font-medium text-[#101110]">
                        {formatCurrency(preview.otherCharges)}
                      </dd>
                    </div>
                    <div className="flex justify-between border-t border-[#101110]/15 pt-3 text-base font-semibold text-[#101110]">
                      <dt>Total Estimated Cost</dt>
                      <dd className="text-lg">{formatCurrency(preview.grandTotal)}</dd>
                    </div>
                  </dl>
                </div>

                <div className="rounded-2xl border border-[#101110]/10 bg-white p-5 text-xs text-[#6C706A]">
                  <p className="font-semibold uppercase tracking-wider text-[#101110]">
                    Key Assumptions & Exclusions
                  </p>
                  <ul className="mt-2.5 list-disc space-y-1.5 pl-4">
                    {preview.assumptions.map((a) => (
                      <li key={a}>{a}</li>
                    ))}
                    {preview.exclusions.slice(0, 2).map((ex) => (
                      <li key={ex}>Excluded: {ex}</li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Customer Details Form (Captured ONLY after building details & review) */}
              <form
                onSubmit={handleSubmitEstimate}
                className="rounded-2xl border border-[#101110]/15 bg-[#F5F5F2]/50 p-6 lg:col-span-6"
              >
                <div className="flex items-center gap-2 text-[#101110]">
                  <FileText className="h-4 w-4 text-[#7B927B]" />
                  <h3 className="text-base font-semibold">
                    Your Details to Generate Estimate PDF
                  </h3>
                </div>
                <p className="mt-1 text-xs text-[#6C706A]">
                  Your building specification ({inputs.buildingType},{" "}
                  {inputs.builtUpArea.toLocaleString("en-IN")} sq.ft.,{" "}
                  {inputs.finishLevel}) is automatically attached.
                </p>

                <input
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={honeypot}
                  onChange={(e) => setHoneypot(e.target.value)}
                  className="hidden"
                  aria-hidden="true"
                />

                <div className="mt-5 space-y-4">
                  <div>
                    <label className="block text-xs font-medium uppercase tracking-wider text-[#6C706A]">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Enter your full name"
                      className="mt-1.5 w-full rounded-xl border border-[#101110]/15 bg-white px-4 py-2.5 text-sm outline-none focus:border-[#7B927B]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium uppercase tracking-wider text-[#6C706A]">
                      Mobile Number *
                    </label>
                    <input
                      type="tel"
                      required
                      value={mobileNumber}
                      onChange={(e) => setMobileNumber(e.target.value)}
                      placeholder="10-digit mobile number"
                      className="mt-1.5 w-full rounded-xl border border-[#101110]/15 bg-white px-4 py-2.5 text-sm outline-none focus:border-[#7B927B]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium uppercase tracking-wider text-[#6C706A]">
                      Construction Location *
                    </label>
                    <input
                      type="text"
                      required
                      value={constructionLocation}
                      onChange={(e) => setConstructionLocation(e.target.value)}
                      placeholder="City / Town / Site area (e.g., Dindigul)"
                      className="mt-1.5 w-full rounded-xl border border-[#101110]/15 bg-white px-4 py-2.5 text-sm outline-none focus:border-[#7B927B]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium uppercase tracking-wider text-[#6C706A]">
                      Email Address (Optional)
                    </label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="mt-1.5 w-full rounded-xl border border-[#101110]/15 bg-white px-4 py-2.5 text-sm outline-none focus:border-[#7B927B]"
                    />
                  </div>

                  <label className="flex items-start gap-2.5 pt-1 text-xs leading-relaxed text-[#4A4E48]">
                    <input
                      type="checkbox"
                      required
                      checked={consentGiven}
                      onChange={(e) => setConsentGiven(e.target.checked)}
                      className="mt-0.5 h-4 w-4 shrink-0 accent-[#101110]"
                    />
                    <span>
                      I consent to HUTECO Infrastructure Development Private
                      Limited using my submitted contact details to respond to
                      this estimate request and follow up regarding my
                      construction requirements.
                    </span>
                  </label>
                </div>

                {submitError && (
                  <div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3.5 text-xs text-red-900">
                    {submitError}
                  </div>
                )}

                <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => setStep(inputs.detailed.enabled ? 3 : 2)}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6C706A] hover:text-[#101110]"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" />
                    <span>Back</span>
                  </button>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex items-center gap-2 rounded-full bg-[#101110] px-7 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-[#1B1D1B] disabled:opacity-60"
                  >
                    {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                    <span>
                      {submitting
                        ? "Saving & Generating PDF..."
                        : "Generate Estimate & Save"}
                    </span>
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
