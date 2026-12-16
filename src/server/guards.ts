import { redirect } from "next/navigation";
import { getCurrentUser } from "./session";

/**
 * Role checks. Every page AND every server action calls one of these,
 * so a shop owner can never read or change another shop's data, and only
 * super admins reach the main admin panel.
 */
export async function requireUser() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return user;
}

/** A shop owner with their shop. Super admins without a shop go to the admin panel. */
export async function requireOwner() {
  const user = await requireUser();
  if (!user.shop) redirect(user.role === "SUPER_ADMIN" ? "/admin" : "/login");
  return { user, shop: user.shop };
}

export async function requireSuperAdmin() {
  const user = await requireUser();
  if (user.role !== "SUPER_ADMIN") redirect("/dashboard");
  return user;
}
