import { redirect } from "next/navigation";
import { requireAdminUser } from "@/lib/supabase/require-admin";
import {
  AdminDashboardClient,
  AdminEnquiryRow,
  AdminEstimateRecord,
  AdminMaterialRow,
  AdminNotificationRow,
  AdminProjectRow,
  AdminSettingRow,
  AdminUserRow,
} from "@/components/admin/AdminDashboardClient";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const { user, serviceClient } = await requireAdminUser();
  if (!user || !serviceClient) {
    redirect("/admin/login");
  }

  const [
    { data: estimates },
    { data: enquiries },
    { data: settings },
    { data: materials },
    { data: projects },
    { data: notifications },
    { data: authUsersData },
  ] = await Promise.all([
    serviceClient
      .from("estimates")
      .select(
        "*, customers(full_name, mobile_number, email, construction_location), estimate_items(*)"
      )
      .order("created_at", { ascending: false })
      .limit(100),
    serviceClient
      .from("contact_enquiries")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(100),
    serviceClient
      .from("estimate_settings")
      .select("*")
      .order("building_type", { ascending: true }),
    serviceClient
      .from("materials")
      .select("*, material_prices(unit_price, active, is_demo)")
      .order("name", { ascending: true }),
    serviceClient
      .from("projects")
      .select("*")
      .order("created_at", { ascending: false }),
    serviceClient
      .from("notification_logs")
      .select("*, estimates(estimate_number)")
      .order("created_at", { ascending: false })
      .limit(100),
    serviceClient.auth.admin.listUsers(),
  ]);

  const formattedMaterials: AdminMaterialRow[] = (materials || []).map((m) => {
    const activePrice = Array.isArray(m.material_prices)
      ? m.material_prices.find((p: { active: boolean }) => p.active)
      : null;
    return {
      id: m.id,
      slug: m.slug,
      name: m.name,
      unit: m.unit,
      default_wastage_pct: Number(m.default_wastage_pct),
      unit_price: activePrice ? Number(activePrice.unit_price) : 0,
      is_demo: activePrice ? Boolean(activePrice.is_demo) : true,
    };
  });

  const adminUsers: AdminUserRow[] = (authUsersData?.users || []).map((u) => ({
    id: u.id,
    email: u.email || "Unknown",
    created_at: u.created_at,
    last_sign_in_at: u.last_sign_in_at || null,
  }));

  return (
    <AdminDashboardClient
      adminEmail={user.email || "Admin"}
      estimates={(estimates || []) as AdminEstimateRecord[]}
      enquiries={(enquiries || []) as AdminEnquiryRow[]}
      settings={(settings || []) as AdminSettingRow[]}
      materials={formattedMaterials}
      projects={(projects || []) as AdminProjectRow[]}
      notifications={(notifications || []) as AdminNotificationRow[]}
      adminUsers={adminUsers}
    />
  );
}
