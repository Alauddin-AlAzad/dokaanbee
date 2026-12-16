import type { Plan } from "@/generated/prisma/client";

/** Limits per plan. Matches the pricing on the landing page. */
export const PLAN_LIMITS: Record<Plan, { postsPerMonth: number; accounts: number; products: number; label: string; price: number }> = {
  FREE: { postsPerMonth: 30, accounts: 2, products: 20, label: "শুরু", price: 0 },
  SHOP: { postsPerMonth: 300, accounts: 6, products: 200, label: "দোকান", price: 990 },
  BUSINESS: { postsPerMonth: 3000, accounts: 20, products: 2000, label: "বড় ব্যবসা", price: 2490 },
};

export const PLANS = Object.keys(PLAN_LIMITS) as Plan[];

export function monthStart(d = new Date()) {
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), 1));
}
