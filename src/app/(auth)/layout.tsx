import { redirect } from "next/navigation";
import { getCurrentUser } from "@/server/session";
import "./auth.css";

export const dynamic = "force-dynamic";

export default async function AuthLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  if (user) redirect(user.role === "SUPER_ADMIN" ? "/admin" : "/dashboard");
  return <main className="au">{children}</main>;
}
