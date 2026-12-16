import type { Metadata } from "next";
import { PanelShell, type NavItem } from "@/components/dashboard/Shell";
import { requireSuperAdmin } from "@/server/guards";
import "../dashboard/dashboard.css";

export const metadata: Metadata = { title: "অ্যাডমিন · Dokanbee", robots: { index: false } };
export const dynamic = "force-dynamic";

/** Main admin panel for Dokanbee staff. Only SUPER_ADMIN users get past requireSuperAdmin. */
export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const admin = await requireSuperAdmin();
  const nav: NavItem[] = [
    { href: "/admin", label: "সারসংক্ষেপ", icon: "home", bottom: true },
    { href: "/admin/shops", label: "দোকান ও গ্রাহক", icon: "users", bottom: true },
    { href: "/admin/audit", label: "কাজের খাতা", icon: "list", bottom: true },
  ];
  return (
    <PanelShell home="/admin" homeLabel="Dokanbee অ্যাডমিন" nav={nav} title="Dokanbee অ্যাডমিন" subtitle={admin.email} tag="অ্যাডমিন">
      {children}
    </PanelShell>
  );
}
