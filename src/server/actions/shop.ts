"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "../db";
import { requireOwner } from "../guards";
import { saveDataUrl, saveUpload, UploadError } from "../media";
import { PLAN_LIMITS } from "../plans";
import { RESERVED_SLUGS, SLUG_RE } from "@/lib/slug";
import type { ActionState } from "./types";

const HEX = /^#[0-9a-fA-F]{6}$/;

const shopSchema = z.object({
  name: z.string().trim().min(1, "দোকানের নাম দিন।").max(80),
  slug: z.string().trim().toLowerCase().regex(SLUG_RE, "ঠিকানায় শুধু ইংরেজি ছোট হাতের অক্ষর, সংখ্যা আর হাইফেন দিন (৩ থেকে ৪০ অক্ষর)।"),
  tagline: z.string().trim().max(120),
  about: z.string().trim().max(1000),
  phone: z.string().trim().max(20),
});

export async function saveShopAction(_prev: ActionState, form: FormData): Promise<ActionState> {
  const { shop } = await requireOwner();
  const parsed = shopSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { error: parsed.error.issues[0]?.message };
  const data = parsed.data;
  if (RESERVED_SLUGS.has(data.slug)) return { error: "এই ঠিকানাটা নেওয়া যাবে না, অন্য একটা দিন।" };
  if (data.slug !== shop.slug && (await db.shop.findUnique({ where: { slug: data.slug }, select: { id: true } }))) {
    return { error: "এই ঠিকানাটা অন্য কেউ নিয়েছে, অন্য একটা দিন।" };
  }
  await db.shop.update({ where: { id: shop.id }, data });
  revalidatePath("/dashboard", "layout");
  revalidatePath(`/s/${shop.slug}`);
  return { ok: "সেভ হয়েছে।" };
}

export async function saveThemeAction(_prev: ActionState, form: FormData): Promise<ActionState> {
  const { shop } = await requireOwner();
  const primary = String(form.get("primary") ?? "");
  const accent = String(form.get("accent") ?? "");
  const themeKey = String(form.get("themeKey") ?? "").slice(0, 40);
  const logo = String(form.get("logo") ?? "");
  if (!HEX.test(primary) || !HEX.test(accent)) return { error: "রঙটা ঠিক নেই।" };

  let logoId: string | null | undefined;
  try {
    if (logo === "") logoId = null; // ready theme: no logo
    else if (logo.startsWith("/media/")) logoId = undefined; // unchanged
    else if (logo.startsWith("data:image/svg")) logoId = null; // sample logos are only for the preview
    else logoId = (await saveDataUrl(shop.id, logo)).id;
  } catch (e) {
    if (e instanceof UploadError) return { error: e.message };
    throw e;
  }
  await db.shop.update({ where: { id: shop.id }, data: { primaryColor: primary, accentColor: accent, themeKey, logoId } });
  revalidatePath("/dashboard", "layout");
  revalidatePath(`/s/${shop.slug}`);
  return { ok: "রঙ আর লোগো সেভ হয়েছে।" };
}

export async function togglePublishAction() {
  const { shop } = await requireOwner();
  await db.shop.update({ where: { id: shop.id }, data: { published: !shop.published } });
  revalidatePath("/dashboard", "layout");
  revalidatePath(`/s/${shop.slug}`);
}

const productSchema = z.object({
  name: z.string().trim().min(1, "প্রোডাক্টের নাম দিন।").max(120),
  price: z.coerce.number({ error: "দাম টাকায় লিখুন, যেমন 1200।" }).int("দাম পূর্ণ টাকায় লিখুন।").min(1, "দাম টাকায় লিখুন, যেমন 1200।").max(10_000_000),
  description: z.string().trim().max(2000).default(""),
});

export async function addProductAction(_prev: ActionState, form: FormData): Promise<ActionState> {
  const { shop } = await requireOwner();
  const raw = Object.fromEntries(form);
  const parsed = productSchema.safeParse({ ...raw, price: String(raw.price ?? "").replace(/[^0-9]/g, "") || "x" });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message };
  const count = await db.product.count({ where: { shopId: shop.id } });
  if (count >= PLAN_LIMITS[shop.plan].products) return { error: "এই প্ল্যানে আর প্রোডাক্ট যোগ করা যাবে না।" };
  let imageId: string | undefined;
  try {
    imageId = (await saveUpload(shop.id, form.get("image")))?.id;
  } catch (e) {
    if (e instanceof UploadError) return { error: e.message };
    throw e;
  }
  await db.product.create({ data: { ...parsed.data, shopId: shop.id, imageId, sortOrder: count } });
  revalidatePath("/dashboard", "layout");
  revalidatePath(`/s/${shop.slug}`);
  return { ok: "প্রোডাক্ট যোগ হয়েছে।" };
}

export async function toggleStockAction(form: FormData) {
  const { shop } = await requireOwner();
  const p = await db.product.findFirst({ where: { id: String(form.get("id")), shopId: shop.id } });
  if (p) await db.product.update({ where: { id: p.id }, data: { inStock: !p.inStock } });
  revalidatePath("/dashboard", "layout");
  revalidatePath(`/s/${shop.slug}`);
}

export async function deleteProductAction(form: FormData) {
  const { shop } = await requireOwner();
  await db.product.deleteMany({ where: { id: String(form.get("id")), shopId: shop.id } });
  revalidatePath("/dashboard", "layout");
  revalidatePath(`/s/${shop.slug}`);
}
