import type { Metadata } from "next";
import { PanelShell, type NavItem } from "@/components/dashboard/Shell";
import { db } from "@/server/db";
import { requireOwner } from "@/server/guards";
import "./dashboard.css";

export const metadata: Metadata = { title: "ড্যাশবোর্ড · Dokanbee" };
export const dynamic = "force-dynamic";

/** The shop owner's panel. Everything inside only ever shows this owner's own shop. */
export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { user, shop } = await requireOwner();
  const [unread, newOrders] = await Promise.all([
    db.conversation.count({ where: { shopId: shop.id, unread: true } }),
    db.order.count({ where: { shopId: shop.id, status: "NEW" } }),
  ]);
  const nav: NavItem[] = [
    { href: "/dashboard", label: "হোম", icon: "home", bottom: true },
    { href: "/dashboard/post", label: "পোস্ট", icon: "post", bottom: true },
    { href: "/dashboard/inbox", label: "ইনবক্স", icon: "inbox", bottom: true, badge: unread },
    { href: "/dashboard/website", label: "ওয়েবসাইট", icon: "web", bottom: true },
    { href: "/dashboard/products", label: "প্রোডাক্ট", icon: "box" },
    { href: "/dashboard/orders", label: "অর্ডার", icon: "order", bottom: true, badge: newOrders },
    { href: "/dashboard/settings", label: "সেটিংস", icon: "gear" },
  ];
  return (
    <PanelShell
      home="/dashboard"
      homeLabel="Dokanbee ড্যাশবোর্ড"
      nav={nav}
      title={shop.name}
      subtitle={user.email}
      topLink={{ href: "/dashboard/settings", label: "সেটিংস" }}
      tag={user.role === "SUPER_ADMIN" ? "অ্যাডমিন" : undefined}
    >
      {children}
    </PanelShell>
  );
}
