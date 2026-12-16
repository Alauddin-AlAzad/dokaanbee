import type { Metadata } from "next";
import { DashboardShell } from "@/components/dashboard/Shell";
import "./dashboard.css";

export const metadata: Metadata = { title: "ড্যাশবোর্ড · Dokanbee" };

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return <DashboardShell>{children}</DashboardShell>;
}
