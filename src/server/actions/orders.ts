"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "../db";
import { requireOwner } from "../guards";
import { rateLimit } from "../rate-limit";
import type { ActionState } from "./types";

const STATUSES = ["NEW", "CONFIRMED", "SHIPPED", "DELIVERED", "CANCELLED"] as const;

export async function setOrderStatusAction(form: FormData) {
  const { shop } = await requireOwner();
  const status = String(form.get("status"));
  if (!(STATUSES as readonly string[]).includes(status)) return;
  await db.order.updateMany({
    where: { id: String(form.get("id")), shopId: shop.id },
    data: { status: status as (typeof STATUSES)[number] },
  });
  revalidatePath("/dashboard", "layout");
}

const orderSchema = z.object({
  productId: z.string().min(1),
  qty: z.coerce.number().int().min(1, "অন্তত ১টা নিন।").max(50, "একবারে ৫০টার বেশি নেওয়া যাবে না।"),
  customerName: z.string().trim().min(1, "আপনার নাম দিন।").max(80),
  phone: z.string().trim().regex(/^(\+?88)?01[3-9]\d{8}$/, "সঠিক মোবাইল নম্বর দিন, যেমন 01712345678।"),
  address: z.string().trim().min(5, "পুরো ঠিকানা দিন।").max(400),
  note: z.string().trim().max(400).default(""),
});

/** A customer places a cash-on-delivery order on a shop's public page. No sign-in needed. */
export async function placeOrderAction(_prev: ActionState, form: FormData): Promise<ActionState> {
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (!rateLimit(`order:${ip}`, 20, 60 * 60 * 1000)) return { error: "অনেকবার চেষ্টা হয়েছে। কিছুক্ষণ পরে আবার চেষ্টা করুন।" };
  const parsed = orderSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { error: parsed.error.issues[0]?.message };
  const d = parsed.data;
  const product = await db.product.findUnique({
    where: { id: d.productId },
    include: { shop: { include: { owner: { select: { status: true } } } } },
  });
  if (!product || !product.shop.published || product.shop.owner.status !== "ACTIVE") return { error: "এই দোকান এখন অর্ডার নিচ্ছে না।" };
  if (!product.inStock) return { error: "দুঃখিত, এটা এখন স্টকে নেই।" };
  const order = await db.order.create({
    data: {
      shopId: product.shopId,
      customerName: d.customerName,
      phone: d.phone,
      address: d.address,
      note: d.note,
      total: product.price * d.qty,
      items: { create: [{ productId: product.id, name: product.name, price: product.price, qty: d.qty }] },
    },
  });
  revalidatePath("/dashboard", "layout");
  return { ok: `অর্ডার নেওয়া হয়েছে। অর্ডার নম্বর ${order.number}। দোকান থেকে শীঘ্রই ফোন করবে।` };
}
