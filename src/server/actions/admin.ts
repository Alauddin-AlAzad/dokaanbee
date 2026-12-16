"use server";

import { revalidatePath } from "next/cache";
import { db } from "../db";
import { requireSuperAdmin } from "../guards";
import { PLANS } from "../plans";
import type { Plan } from "@/generated/prisma/client";

/** Suspend or re-enable a shop owner. Suspending signs them out everywhere. Only super admins. */
export async function setUserStatusAction(form: FormData) {
  const admin = await requireSuperAdmin();
  const userId = String(form.get("userId"));
  const status = form.get("status") === "SUSPENDED" ? "SUSPENDED" : "ACTIVE";
  if (userId === admin.id) return; // never lock yourself out
  const target = await db.user.findUnique({ where: { id: userId }, select: { role: true } });
  if (!target || target.role === "SUPER_ADMIN") return;
  await db.$transaction([
    db.user.update({ where: { id: userId }, data: { status } }),
    ...(status === "SUSPENDED" ? [db.session.deleteMany({ where: { userId } })] : []),
    db.auditLog.create({ data: { actorId: admin.id, action: status === "SUSPENDED" ? "user.suspend" : "user.enable", targetType: "User", targetId: userId } }),
  ]);
  revalidatePath("/admin", "layout");
}

export async function setPlanAction(form: FormData) {
  const admin = await requireSuperAdmin();
  const shopId = String(form.get("shopId"));
  const plan = String(form.get("plan")) as Plan;
  if (!PLANS.includes(plan)) return;
  const shop = await db.shop.findUnique({ where: { id: shopId }, select: { plan: true } });
  if (!shop || shop.plan === plan) return;
  await db.$transaction([
    db.shop.update({ where: { id: shopId }, data: { plan } }),
    db.auditLog.create({ data: { actorId: admin.id, action: "shop.plan", targetType: "Shop", targetId: shopId, details: { from: shop.plan, to: plan } } }),
  ]);
  revalidatePath("/admin", "layout");
}

/** Hide a shop's public page (for example after a complaint). */
export async function setShopPublishedAction(form: FormData) {
  const admin = await requireSuperAdmin();
  const shopId = String(form.get("shopId"));
  const published = form.get("published") === "true";
  await db.$transaction([
    db.shop.update({ where: { id: shopId }, data: { published } }),
    db.auditLog.create({ data: { actorId: admin.id, action: published ? "shop.publish" : "shop.unpublish", targetType: "Shop", targetId: shopId } }),
  ]);
  revalidatePath("/admin", "layout");
}
