import { redirect } from "next/navigation";
import { getCurrentAdmin } from "@/lib/auth";
import { getClinicSettings } from "@/lib/clinic-data";
import { AdminShell } from "@/components/admin/AdminShell";

export const dynamic = "force-dynamic";

export default async function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const admin = await getCurrentAdmin();
  if (!admin) {
    redirect("/admin/login");
  }

  const settings = await getClinicSettings();

  return (
    <AdminShell admin={admin} clinicName={settings.clinic_name}>
      {children}
    </AdminShell>
  );
}
