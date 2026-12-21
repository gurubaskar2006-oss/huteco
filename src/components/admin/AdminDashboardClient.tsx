"use client";

import { useState, FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  LogOut,
  Users,
  FileText,
  IndianRupee,
  FolderKanban,
  Bell,
  Download,
  RefreshCw,
  Phone,
  MessageCircle,
  Plus,
  Mail,
  ShieldCheck,
} from "lucide-react";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";
import { COMPANY_INFO, getWhatsAppContactUrl } from "@/config/company";
import { NumericInput } from "@/components/estimator/NumericInput";

export interface AdminEstimateRecord {
  id: string;
  estimate_number: string;
  building_type: string;
  built_up_area: number;
  number_of_floors: number;
  finish_level: string;
  quick_estimate_rate: number;
  quick_estimate_total: number;
  detailed_estimate_total: number;
  labour_cost: number;
  other_charges: number;
  grand_total: number;
  lead_status: string;
  assumptions: string[];
  created_at: string;
  customers: {
    full_name: string;
    mobile_number: string;
    email: string | null;
    construction_location: string;
  };
  estimate_items: Array<{
    id: string;
    item_name: string;
    quantity: number;
    unit: string;
    unit_price: number;
    total_cost: number;
  }>;
}

export interface AdminSettingRow {
  id: string;
  building_type: "Residential" | "Commercial" | "Other";
  finish_level: "Basic" | "Standard" | "Premium";
  rate_per_sqft: number;
  labour_pct: number;
  other_charges_pct: number;
  validity_days: number;
  is_demo: boolean;
}

export interface AdminMaterialRow {
  id: string;
  slug: string;
  name: string;
  unit: string;
  default_wastage_pct: number;
  unit_price: number;
  is_demo: boolean;
}

export interface AdminProjectRow {
  id: string;
  title: string;
  category: string;
  description: string;
  location: string | null;
  image_urls: string[];
  featured: boolean;
  published: boolean;
  is_demo: boolean;
}

export interface AdminNotificationRow {
  id: string;
  estimate_id: string | null;
  notification_type: "email" | "whatsapp";
  recipient: string | null;
  status: "pending" | "sent" | "failed" | "not_configured";
  error_message: string | null;
  retry_count: number;
  created_at: string;
  estimates?: { estimate_number: string } | null;
}

export interface AdminEnquiryRow {
  id: string;
  full_name: string;
  mobile_number: string;
  email: string | null;
  subject: string | null;
  message: string;
  status: "New" | "Contacted" | "Closed";
  created_at: string;
}

export interface AdminUserRow {
  id: string;
  email: string;
  created_at: string;
  last_sign_in_at: string | null;
}

interface AdminDashboardClientProps {
  adminEmail: string;
  estimates: AdminEstimateRecord[];
  enquiries: AdminEnquiryRow[];
  settings: AdminSettingRow[];
  materials: AdminMaterialRow[];
  projects: AdminProjectRow[];
  notifications: AdminNotificationRow[];
  adminUsers: AdminUserRow[];
}

const LEAD_STATUSES = [
  "New",
  "Contacted",
  "Site Visit Scheduled",
  "Quotation Sent",
  "Converted",
  "Closed",
];

type TabKey =
  | "overview"
  | "leads"
  | "enquiries"
  | "rates"
  | "projects"
  | "notifications"
  | "team";

export function AdminDashboardClient({
  adminEmail,
  estimates: initialEstimates,
  enquiries: initialEnquiries,
  settings: initialSettings,
  materials: initialMaterials,
  projects: initialProjects,
  notifications: initialNotifications,
  adminUsers: initialAdminUsers,
}: AdminDashboardClientProps) {
  const router = useRouter();
  const [tab, setTab] = useState<TabKey>("overview");
  const [estimates, setEstimates] = useState(initialEstimates);
  const [enquiries, setEnquiries] = useState(initialEnquiries);
  const [selectedEstimate, setSelectedEstimate] =
    useState<AdminEstimateRecord | null>(null);
  const [settings, setSettings] = useState(initialSettings);
  const [materials, setMaterials] = useState(initialMaterials);
  const [projects, setProjects] = useState(initialProjects);
  const [notifications, setNotifications] = useState(initialNotifications);
  const [adminUsers, setAdminUsers] = useState(initialAdminUsers);
  const [toast, setToast] = useState<string | null>(null);

  // Add second equal-access admin form
  const [newAdminEmail, setNewAdminEmail] = useState("");
  const [newAdminPassword, setNewAdminPassword] = useState("");
  const [creatingAdmin, setCreatingAdmin] = useState(false);

  // Project form
  const [projTitle, setProjTitle] = useState("");
  const [projCategory, setProjCategory] = useState("Residential Architecture");
  const [projLocation, setProjLocation] = useState("");
  const [projImageUrl, setProjImageUrl] = useState("/images/project-residential.jpg");
  const [projDesc, setProjDesc] = useState("");
  const [projPublished, setProjPublished] = useState(false);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  };

  async function handleSignOut() {
    const supabase = createBrowserSupabaseClient();
    if (supabase) await supabase.auth.signOut();
    router.push("/admin/login");
    router.refresh();
  }

  async function updateLeadStatus(estimateId: string, leadStatus: string) {
    const res = await fetch(`/api/admin/leads/${estimateId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ leadStatus }),
    });
    if (res.ok) {
      setEstimates((prev) =>
        prev.map((e) =>
          e.id === estimateId ? { ...e, lead_status: leadStatus } : e
        )
      );
      showToast("Lead status updated.");
    }
  }

  async function saveSettingRow(row: AdminSettingRow) {
    const res = await fetch("/api/admin/rates", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type: "setting",
        buildingType: row.building_type,
        finishLevel: row.finish_level,
        ratePerSqft: Number(row.rate_per_sqft),
        labourPct: Number(row.labour_pct),
        otherChargesPct: Number(row.other_charges_pct),
        validityDays: Number(row.validity_days),
        isDemo: row.is_demo,
      }),
    });
    if (res.ok) showToast(`Updated ${row.building_type} (${row.finish_level}) rate.`);
  }

  async function saveMaterialRow(mat: AdminMaterialRow) {
    const res = await fetch("/api/admin/rates", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type: "material",
        slug: mat.slug,
        unitPrice: Number(mat.unit_price),
        defaultWastagePct: Number(mat.default_wastage_pct),
        isDemo: mat.is_demo,
      }),
    });
    if (res.ok) showToast(`Updated ${mat.name} price.`);
  }

  async function handleCreateProject(e: FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/projects", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: projTitle,
        category: projCategory,
        location: projLocation,
        imageUrl: projImageUrl,
        description: projDesc,
        published: projPublished,
        featured: false,
        isDemo: false,
      }),
    });
    const data = await res.json();
    if (res.ok && data.project) {
      setProjects((prev) => [data.project, ...prev]);
      setProjTitle("");
      setProjLocation("");
      setProjDesc("");
      showToast("Project saved.");
    }
  }

  async function toggleProjectPublish(p: AdminProjectRow) {
    const res = await fetch("/api/admin/projects", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: p.id,
        title: p.title,
        category: p.category,
        description: p.description,
        location: p.location || "",
        imageUrl: p.image_urls[0] || "/images/project-residential.jpg",
        featured: p.featured,
        published: !p.published,
        isDemo: p.is_demo,
      }),
    });
    const data = await res.json();
    if (res.ok && data.project) {
      setProjects((prev) =>
        prev.map((item) => (item.id === p.id ? data.project : item))
      );
      showToast(data.project.published ? "Project published." : "Project unpublished.");
    }
  }

  async function retryNotification(id: string) {
    const res = await fetch(`/api/admin/notifications/${id}/retry`, {
      method: "POST",
    });
    const data = await res.json();
    setNotifications((prev) =>
      prev.map((n) =>
        n.id === id
          ? {
              ...n,
              status: data.status || n.status,
              error_message: data.error || null,
              retry_count: n.retry_count + 1,
            }
          : n
      )
    );
    showToast(`Notification retry result: ${data.status}`);
  }

  async function updateEnquiryStatus(
    id: string,
    status: "New" | "Contacted" | "Closed"
  ) {
    const res = await fetch(`/api/admin/enquiries/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      setEnquiries((prev) =>
        prev.map((eq) => (eq.id === id ? { ...eq, status } : eq))
      );
      showToast("Enquiry status updated.");
    }
  }

  async function handleCreateAdminUser(e: FormEvent) {
    e.preventDefault();
    setCreatingAdmin(true);
    try {
      const res = await fetch("/api/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: newAdminEmail,
          password: newAdminPassword,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "Could not create admin user.");
      } else if (data.user) {
        setAdminUsers((prev) => [...prev, data.user]);
        setNewAdminEmail("");
        setNewAdminPassword("");
        showToast("Equal-access admin user created.");
      }
    } finally {
      setCreatingAdmin(false);
    }
  }

  const newLeadsCount = estimates.filter((e) => e.lead_status === "New").length;
  const convertedCount = estimates.filter((e) => e.lead_status === "Converted").length;
  const pendingNotifsCount = notifications.filter(
    (n) => n.status === "pending" || n.status === "failed"
  ).length;

  return (
    <div className="min-h-screen bg-[#F5F5F2]">
      {/* Top Bar */}
      <header className="border-b border-[#101110]/10 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4">
            <Link
              href="/"
              className="text-base font-semibold tracking-[0.2em] text-[#101110]"
            >
              {COMPANY_INFO.brandName}
            </Link>
            <span className="rounded-full bg-[#DCE5D9] px-3 py-1 text-xs font-medium text-[#101110]">
              Admin Console
            </span>
          </div>
          <div className="flex items-center gap-4">
            <span className="hidden text-xs text-[#6C706A] sm:inline">
              {adminEmail}
            </span>
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#101110]/15 px-4 py-2 text-xs font-medium text-[#101110] hover:bg-[#F5F5F2]"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="mx-auto flex max-w-7xl gap-2 overflow-x-auto px-4 pb-3 sm:px-6 lg:px-8">
          {[
            { id: "overview" as const, label: "Overview", icon: FileText },
            { id: "leads" as const, label: "Customer Leads", icon: Users },
            { id: "enquiries" as const, label: "Enquiries", icon: Mail },
            { id: "rates" as const, label: "Price Management", icon: IndianRupee },
            { id: "projects" as const, label: "Projects", icon: FolderKanban },
            { id: "notifications" as const, label: "Notifications", icon: Bell },
            { id: "team" as const, label: "Admin Users", icon: ShieldCheck },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`inline-flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition-colors ${
                  tab === item.id
                    ? "bg-[#101110] text-white"
                    : "text-[#6C706A] hover:bg-[#F5F5F2] hover:text-[#101110]"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </header>

      {toast && (
        <div className="fixed bottom-6 right-6 z-50 rounded-full bg-[#101110] px-5 py-3 text-xs font-medium text-white shadow-lg">
          {toast}
        </div>
      )}

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* OVERVIEW TAB */}
        {tab === "overview" && (
          <div className="space-y-8">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[
                { label: "Total Estimates", value: estimates.length },
                { label: "New Leads", value: newLeadsCount },
                { label: "Converted", value: convertedCount },
                { label: "Pending / Failed Alerts", value: pendingNotifsCount },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-2xl border border-[#101110]/10 bg-white p-6"
                >
                  <p className="text-xs font-medium uppercase tracking-wider text-[#6C706A]">
                    {stat.label}
                  </p>
                  <p className="mt-2 font-serif text-4xl text-[#101110]">
                    {stat.value}
                  </p>
                </div>
              ))}
            </div>

            <div className="rounded-3xl border border-[#101110]/10 bg-white p-6">
              <h2 className="font-serif text-2xl text-[#101110]">
                Recent Estimate Requests
              </h2>
              {estimates.length === 0 ? (
                <p className="mt-4 text-sm text-[#6C706A]">
                  No estimates submitted yet. Submitted customer estimates will
                  appear here.
                </p>
              ) : (
                <div className="mt-4 overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="border-b border-[#101110]/10 text-xs uppercase text-[#6C706A]">
                      <tr>
                        <th className="py-3 pr-4">Estimate No</th>
                        <th className="py-3 pr-4">Customer</th>
                        <th className="py-3 pr-4">Location</th>
                        <th className="py-3 pr-4">Total</th>
                        <th className="py-3">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#101110]/8">
                      {estimates.slice(0, 6).map((est) => (
                        <tr key={est.id}>
                          <td className="py-3 pr-4 font-mono text-xs font-semibold">
                            {est.estimate_number}
                          </td>
                          <td className="py-3 pr-4">{est.customers?.full_name}</td>
                          <td className="py-3 pr-4 text-[#6C706A]">
                            {est.customers?.construction_location}
                          </td>
                          <td className="py-3 pr-4 font-semibold">
                            ₹{Number(est.grand_total).toLocaleString("en-IN")}
                          </td>
                          <td className="py-3">
                            <span className="rounded-full bg-[#F5F5F2] px-2.5 py-1 text-xs font-medium">
                              {est.lead_status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* CUSTOMER LEADS & ESTIMATE DETAILS TAB */}
        {tab === "leads" && (
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="rounded-3xl border border-[#101110]/10 bg-white p-6 lg:col-span-7">
              <h2 className="font-serif text-2xl text-[#101110]">
                Customer Leads
              </h2>
              {estimates.length === 0 ? (
                <p className="mt-4 text-sm text-[#6C706A]">
                  No customer leads recorded yet.
                </p>
              ) : (
                <div className="mt-4 space-y-3">
                  {estimates.map((est) => (
                    <div
                      key={est.id}
                      onClick={() => setSelectedEstimate(est)}
                      className={`cursor-pointer rounded-2xl border p-4 transition-colors ${
                        selectedEstimate?.id === est.id
                          ? "border-[#101110] bg-[#F5F5F2]"
                          : "border-[#101110]/10 hover:bg-[#F5F5F2]/50"
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <p className="font-mono text-xs font-semibold text-[#7B927B]">
                            {est.estimate_number}
                          </p>
                          <p className="text-base font-semibold text-[#101110]">
                            {est.customers?.full_name}
                          </p>
                          <p className="text-xs text-[#6C706A]">
                            {est.customers?.mobile_number} ·{" "}
                            {est.customers?.construction_location}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-base font-semibold text-[#101110]">
                            ₹{Number(est.grand_total).toLocaleString("en-IN")}
                          </p>
                          <select
                            value={est.lead_status}
                            onClick={(e) => e.stopPropagation()}
                            onChange={(e) =>
                              updateLeadStatus(est.id, e.target.value)
                            }
                            className="mt-1 rounded-lg border border-[#101110]/15 bg-white px-2.5 py-1 text-xs"
                          >
                            {LEAD_STATUSES.map((s) => (
                              <option key={s} value={s}>
                                {s}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="rounded-3xl border border-[#101110]/10 bg-white p-6 lg:col-span-5">
              {!selectedEstimate ? (
                <p className="text-sm text-[#6C706A]">
                  Select a lead on the left to inspect complete estimate details,
                  material breakdown, and download the PDF.
                </p>
              ) : (
                <div className="space-y-4">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="font-mono text-xs text-[#7B927B]">
                        {selectedEstimate.estimate_number}
                      </p>
                      <h3 className="font-serif text-2xl text-[#101110]">
                        {selectedEstimate.customers?.full_name}
                      </h3>
                    </div>
                    <a
                      href={`/api/admin/estimates/${selectedEstimate.id}/pdf`}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#101110] px-4 py-2 text-xs font-semibold text-white"
                    >
                      <Download className="h-3.5 w-3.5" />
                      <span>PDF</span>
                    </a>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <a
                      href={`tel:${selectedEstimate.customers?.mobile_number}`}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#101110]/15 px-3 py-1.5 text-xs font-medium"
                    >
                      <Phone className="h-3 w-3" />
                      <span>{selectedEstimate.customers?.mobile_number}</span>
                    </a>
                    <a
                      href={getWhatsAppContactUrl(
                        `Hello ${selectedEstimate.customers?.full_name}, following up on your HUTECO estimate ${selectedEstimate.estimate_number}.`
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#DCE5D9] px-3 py-1.5 text-xs font-medium"
                    >
                      <MessageCircle className="h-3 w-3" />
                      <span>WhatsApp</span>
                    </a>
                  </div>

                  <div className="rounded-2xl bg-[#F5F5F2] p-4 text-xs space-y-1.5">
                    <p>
                      <strong>Spec:</strong> {selectedEstimate.building_type} ·{" "}
                      {selectedEstimate.built_up_area} sq.ft. ·{" "}
                      {selectedEstimate.number_of_floors} floor(s) ·{" "}
                      {selectedEstimate.finish_level}
                    </p>
                    <p>
                      <strong>Quick Benchmark:</strong> ₹
                      {Number(
                        selectedEstimate.quick_estimate_total
                      ).toLocaleString("en-IN")}
                    </p>
                    <p>
                      <strong>Grand Total:</strong> ₹
                      {Number(selectedEstimate.grand_total).toLocaleString(
                        "en-IN"
                      )}
                    </p>
                  </div>

                  {selectedEstimate.estimate_items?.length > 0 && (
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-[#6C706A]">
                        Material Breakdown
                      </p>
                      <ul className="mt-2 divide-y divide-[#101110]/8 text-xs">
                        {selectedEstimate.estimate_items.map((it) => (
                          <li
                            key={it.id}
                            className="flex justify-between py-2"
                          >
                            <span>
                              {it.item_name} ({it.quantity} {it.unit})
                            </span>
                            <span className="font-semibold">
                              ₹{Number(it.total_cost).toLocaleString("en-IN")}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        {/* PRICE MANAGEMENT TAB */}
        {tab === "rates" && (
          <div className="space-y-8">
            <div className="rounded-3xl border border-[#101110]/10 bg-white p-6">
              <h2 className="font-serif text-2xl text-[#101110]">
                Per Sq.Ft. Construction Rates
              </h2>
              <p className="mt-1 text-xs text-[#6C706A]">
                Updates apply to future estimates only. Existing estimates retain
                their original price snapshots.
              </p>

              <div className="mt-5 overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-[#101110]/10 text-xs uppercase text-[#6C706A]">
                    <tr>
                      <th className="py-2 pr-3">Building</th>
                      <th className="py-2 pr-3">Finish</th>
                      <th className="py-2 pr-3">Rate / Sq.Ft (₹)</th>
                      <th className="py-2 pr-3">Labour %</th>
                      <th className="py-2 pr-3">Other %</th>
                      <th className="py-2 pr-3">Demo</th>
                      <th className="py-2">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#101110]/8">
                    {settings.map((row) => (
                      <tr key={row.id}>
                        <td className="py-2.5 pr-3 font-medium">
                          {row.building_type}
                        </td>
                        <td className="py-2.5 pr-3">{row.finish_level}</td>
                        <td className="py-2.5 pr-3">
                          <NumericInput
                            min={0}
                            allowDecimal
                            value={row.rate_per_sqft}
                            onChange={(val) =>
                              setSettings((prev) =>
                                prev.map((s) =>
                                  s.id === row.id
                                    ? { ...s, rate_per_sqft: val }
                                    : s
                                )
                              )
                            }
                            className="w-28 rounded-lg border border-[#101110]/15 px-2.5 py-1.5 text-sm"
                          />
                        </td>
                        <td className="py-2.5 pr-3">
                          <NumericInput
                            min={0}
                            max={100}
                            allowDecimal
                            value={row.labour_pct}
                            onChange={(val) =>
                              setSettings((prev) =>
                                prev.map((s) =>
                                  s.id === row.id ? { ...s, labour_pct: val } : s
                                )
                              )
                            }
                            className="w-20 rounded-lg border border-[#101110]/15 px-2.5 py-1.5 text-sm"
                          />
                        </td>
                        <td className="py-2.5 pr-3">
                          <NumericInput
                            min={0}
                            max={100}
                            allowDecimal
                            value={row.other_charges_pct}
                            onChange={(val) =>
                              setSettings((prev) =>
                                prev.map((s) =>
                                  s.id === row.id
                                    ? { ...s, other_charges_pct: val }
                                    : s
                                )
                              )
                            }
                            className="w-20 rounded-lg border border-[#101110]/15 px-2.5 py-1.5 text-sm"
                          />
                        </td>
                        <td className="py-2.5 pr-3">
                          <input
                            type="checkbox"
                            checked={row.is_demo}
                            onChange={(e) =>
                              setSettings((prev) =>
                                prev.map((s) =>
                                  s.id === row.id
                                    ? { ...s, is_demo: e.target.checked }
                                    : s
                                )
                              )
                            }
                          />
                        </td>
                        <td className="py-2.5">
                          <button
                            type="button"
                            onClick={() => saveSettingRow(row)}
                            className="rounded-full bg-[#101110] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#1B1D1B]"
                          >
                            Save
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="rounded-3xl border border-[#101110]/10 bg-white p-6">
              <h2 className="font-serif text-2xl text-[#101110]">
                Material Unit Prices
              </h2>
              <div className="mt-5 overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-[#101110]/10 text-xs uppercase text-[#6C706A]">
                    <tr>
                      <th className="py-2 pr-3">Material</th>
                      <th className="py-2 pr-3">Unit</th>
                      <th className="py-2 pr-3">Unit Price (₹)</th>
                      <th className="py-2 pr-3">Wastage %</th>
                      <th className="py-2 pr-3">Demo</th>
                      <th className="py-2">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#101110]/8">
                    {materials.map((mat) => (
                      <tr key={mat.id}>
                        <td className="py-2.5 pr-3 font-medium">{mat.name}</td>
                        <td className="py-2.5 pr-3 text-[#6C706A]">
                          {mat.unit}
                        </td>
                        <td className="py-2.5 pr-3">
                          <NumericInput
                            min={0}
                            allowDecimal
                            value={mat.unit_price}
                            onChange={(val) =>
                              setMaterials((prev) =>
                                prev.map((m) =>
                                  m.id === mat.id ? { ...m, unit_price: val } : m
                                )
                              )
                            }
                            className="w-28 rounded-lg border border-[#101110]/15 px-2.5 py-1.5 text-sm"
                          />
                        </td>
                        <td className="py-2.5 pr-3">
                          <NumericInput
                            min={0}
                            max={100}
                            allowDecimal
                            value={mat.default_wastage_pct}
                            onChange={(val) =>
                              setMaterials((prev) =>
                                prev.map((m) =>
                                  m.id === mat.id
                                    ? { ...m, default_wastage_pct: val }
                                    : m
                                )
                              )
                            }
                            className="w-20 rounded-lg border border-[#101110]/15 px-2.5 py-1.5 text-sm"
                          />
                        </td>
                        <td className="py-2.5 pr-3">
                          <input
                            type="checkbox"
                            checked={mat.is_demo}
                            onChange={(e) =>
                              setMaterials((prev) =>
                                prev.map((m) =>
                                  m.id === mat.id
                                    ? { ...m, is_demo: e.target.checked }
                                    : m
                                )
                              )
                            }
                          />
                        </td>
                        <td className="py-2.5">
                          <button
                            type="button"
                            onClick={() => saveMaterialRow(mat)}
                            className="rounded-full bg-[#101110] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#1B1D1B]"
                          >
                            Save
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* PROJECT MANAGEMENT TAB */}
        {tab === "projects" && (
          <div className="grid gap-6 lg:grid-cols-12">
            <form
              onSubmit={handleCreateProject}
              className="rounded-3xl border border-[#101110]/10 bg-white p-6 lg:col-span-5"
            >
              <h2 className="font-serif text-2xl text-[#101110]">
                Add Verified Project
              </h2>
              <p className="mt-1 text-xs text-[#6C706A]">
                Only verified HUTECO projects should be published to the public
                portfolio.
              </p>

              <div className="mt-5 space-y-4">
                <div>
                  <label className="text-xs font-medium text-[#6C706A]">
                    Project Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={projTitle}
                    onChange={(e) => setProjTitle(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[#101110]/15 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-[#6C706A]">
                    Category *
                  </label>
                  <input
                    type="text"
                    required
                    value={projCategory}
                    onChange={(e) => setProjCategory(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[#101110]/15 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-[#6C706A]">
                    Location
                  </label>
                  <input
                    type="text"
                    value={projLocation}
                    onChange={(e) => setProjLocation(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[#101110]/15 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-[#6C706A]">
                    Image URL *
                  </label>
                  <input
                    type="text"
                    required
                    value={projImageUrl}
                    onChange={(e) => setProjImageUrl(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[#101110]/15 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-[#6C706A]">
                    Description *
                  </label>
                  <textarea
                    rows={3}
                    required
                    value={projDesc}
                    onChange={(e) => setProjDesc(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[#101110]/15 px-3 py-2 text-sm"
                  />
                </div>
                <label className="flex items-center gap-2 text-xs">
                  <input
                    type="checkbox"
                    checked={projPublished}
                    onChange={(e) => setProjPublished(e.target.checked)}
                  />
                  <span>Publish immediately</span>
                </label>
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 rounded-full bg-[#101110] px-6 py-2.5 text-xs font-semibold text-white"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Save Project</span>
                </button>
              </div>
            </form>

            <div className="rounded-3xl border border-[#101110]/10 bg-white p-6 lg:col-span-7">
              <h2 className="font-serif text-2xl text-[#101110]">
                Managed Projects
              </h2>
              {projects.length === 0 ? (
                <p className="mt-4 text-sm text-[#6C706A]">
                  No database projects added yet. Public site currently displays
                  the replaceable demo architectural concepts.
                </p>
              ) : (
                <div className="mt-4 space-y-3">
                  {projects.map((p) => (
                    <div
                      key={p.id}
                      className="flex items-center justify-between gap-4 rounded-2xl border border-[#101110]/10 p-4"
                    >
                      <div>
                        <p className="font-semibold text-[#101110]">
                          {p.title}
                        </p>
                        <p className="text-xs text-[#6C706A]">
                          {p.category}
                          {p.location ? ` · ${p.location}` : ""}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleProjectPublish(p)}
                        className={`rounded-full px-4 py-1.5 text-xs font-semibold ${
                          p.published
                            ? "bg-[#DCE5D9] text-[#101110]"
                            : "bg-[#F5F5F2] text-[#6C706A]"
                        }`}
                      >
                        {p.published ? "Published" : "Draft"}
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* NOTIFICATION MANAGEMENT TAB */}
        {tab === "notifications" && (
          <div className="rounded-3xl border border-[#101110]/10 bg-white p-6">
            <h2 className="font-serif text-2xl text-[#101110]">
              Notification Delivery Logs
            </h2>
            {notifications.length === 0 ? (
              <p className="mt-4 text-sm text-[#6C706A]">
                No notifications logged yet.
              </p>
            ) : (
              <div className="mt-4 overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-[#101110]/10 text-xs uppercase text-[#6C706A]">
                    <tr>
                      <th className="py-2 pr-3">Estimate</th>
                      <th className="py-2 pr-3">Channel</th>
                      <th className="py-2 pr-3">Status</th>
                      <th className="py-2 pr-3">Retries</th>
                      <th className="py-2 pr-3">Details</th>
                      <th className="py-2">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#101110]/8">
                    {notifications.map((n) => (
                      <tr key={n.id}>
                        <td className="py-2.5 pr-3 font-mono text-xs">
                          {n.estimates?.estimate_number || "—"}
                        </td>
                        <td className="py-2.5 pr-3 uppercase text-xs font-semibold">
                          {n.notification_type}
                        </td>
                        <td className="py-2.5 pr-3">
                          <span
                            className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                              n.status === "sent"
                                ? "bg-[#DCE5D9] text-[#101110]"
                                : n.status === "failed"
                                ? "bg-red-100 text-red-900"
                                : "bg-[#F5F5F2] text-[#6C706A]"
                            }`}
                          >
                            {n.status}
                          </span>
                        </td>
                        <td className="py-2.5 pr-3 text-xs">{n.retry_count}</td>
                        <td className="py-2.5 pr-3 text-xs text-[#6C706A]">
                          {n.error_message || "Delivered"}
                        </td>
                        <td className="py-2.5">
                          {n.status !== "sent" && (
                            <button
                              type="button"
                              onClick={() => retryNotification(n.id)}
                              className="inline-flex items-center gap-1 rounded-full border border-[#101110]/15 px-3 py-1 text-xs font-medium hover:bg-[#F5F5F2]"
                            >
                              <RefreshCw className="h-3 w-3" />
                              <span>Retry</span>
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* CONTACT ENQUIRIES TAB */}
        {tab === "enquiries" && (
          <div className="rounded-3xl border border-[#101110]/10 bg-white p-6">
            <h2 className="font-serif text-2xl text-[#101110]">
              Contact Enquiries
            </h2>
            {enquiries.length === 0 ? (
              <p className="mt-4 text-sm text-[#6C706A]">
                No contact form enquiries submitted yet.
              </p>
            ) : (
              <div className="mt-4 space-y-3">
                {enquiries.map((eq) => (
                  <div
                    key={eq.id}
                    className="flex flex-col justify-between gap-4 rounded-2xl border border-[#101110]/10 p-4 sm:flex-row sm:items-start"
                  >
                    <div>
                      <p className="font-semibold text-[#101110]">
                        {eq.full_name}{" "}
                        <span className="font-normal text-xs text-[#6C706A]">
                          · {eq.mobile_number}
                          {eq.email ? ` · ${eq.email}` : ""}
                        </span>
                      </p>
                      {eq.subject && (
                        <p className="mt-1 text-xs font-medium text-[#7B927B]">
                          {eq.subject}
                        </p>
                      )}
                      <p className="mt-1.5 text-sm text-[#4A4E48]">{eq.message}</p>
                    </div>
                    <select
                      value={eq.status}
                      onChange={(e) =>
                        updateEnquiryStatus(
                          eq.id,
                          e.target.value as "New" | "Contacted" | "Closed"
                        )
                      }
                      className="shrink-0 rounded-lg border border-[#101110]/15 bg-white px-3 py-1.5 text-xs"
                    >
                      <option value="New">New</option>
                      <option value="Contacted">Contacted</option>
                      <option value="Closed">Closed</option>
                    </select>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* EQUAL-ACCESS ADMIN USERS TAB */}
        {tab === "team" && (
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="rounded-3xl border border-[#101110]/10 bg-white p-6 lg:col-span-7">
              <h2 className="font-serif text-2xl text-[#101110]">
                Authorised Admin Accounts (Equal Access)
              </h2>
              <p className="mt-1 text-xs text-[#6C706A]">
                All listed staff accounts have equal full access to Customer
                Leads, Price Management, Projects, Enquiries, and Notifications.
              </p>
              <div className="mt-5 space-y-3">
                {adminUsers.map((u) => (
                  <div
                    key={u.id}
                    className="flex items-center justify-between rounded-2xl border border-[#101110]/10 p-4"
                  >
                    <div>
                      <p className="text-sm font-semibold text-[#101110]">
                        {u.email}
                      </p>
                      <p className="text-xs text-[#6C706A]">
                        Created:{" "}
                        {new Date(u.created_at).toLocaleDateString("en-IN")}
                        {u.last_sign_in_at
                          ? ` · Last sign-in: ${new Date(
                              u.last_sign_in_at
                            ).toLocaleDateString("en-IN")}`
                          : " · Not signed in yet"}
                      </p>
                    </div>
                    <span className="rounded-full bg-[#DCE5D9] px-3 py-1 text-xs font-semibold text-[#101110]">
                      Full Admin
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <form
              onSubmit={handleCreateAdminUser}
              className="rounded-3xl border border-[#101110]/10 bg-white p-6 lg:col-span-5"
            >
              <h3 className="font-serif text-2xl text-[#101110]">
                Add Equal-Access Admin
              </h3>
              <p className="mt-1 text-xs text-[#6C706A]">
                Provision a second director or staff login in Supabase Auth.
              </p>
              <div className="mt-5 space-y-4">
                <div>
                  <label className="text-xs font-medium text-[#6C706A]">
                    Admin Email *
                  </label>
                  <input
                    type="email"
                    required
                    value={newAdminEmail}
                    onChange={(e) => setNewAdminEmail(e.target.value)}
                    placeholder="director@example.com"
                    className="mt-1 w-full rounded-xl border border-[#101110]/15 px-3 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-[#6C706A]">
                    Password (min 8 chars) *
                  </label>
                  <input
                    type="password"
                    required
                    minLength={8}
                    value={newAdminPassword}
                    onChange={(e) => setNewAdminPassword(e.target.value)}
                    placeholder="••••••••"
                    className="mt-1 w-full rounded-xl border border-[#101110]/15 px-3 py-2.5 text-sm"
                  />
                </div>
                <button
                  type="submit"
                  disabled={creatingAdmin}
                  className="inline-flex items-center gap-2 rounded-full bg-[#101110] px-6 py-2.5 text-xs font-semibold text-white disabled:opacity-60"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>
                    {creatingAdmin ? "Creating..." : "Create Admin User"}
                  </span>
                </button>
              </div>
            </form>
          </div>
        )}
      </main>
    </div>
  );
}
