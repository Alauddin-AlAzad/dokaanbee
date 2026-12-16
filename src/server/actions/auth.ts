"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { randomToken } from "../crypto";
import { db } from "../db";
import { DUMMY_HASH, MIN_PASSWORD, hashPassword, verifyPassword } from "../password";
import { rateLimit } from "../rate-limit";
import { createSession, destroySession } from "../session";
import { slugify, RESERVED_SLUGS } from "@/lib/slug";
import type { ActionState } from "./types";

const clientIp = async () => (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() || "local";

const signupSchema = z.object({
  name: z.string().trim().min(1, "আপনার নাম দিন।").max(80),
  shop: z.string().trim().min(1, "দোকানের নাম দিন।").max(80),
  email: z.email("সঠিক ইমেইল দিন।").transform((v) => v.trim().toLowerCase()),
  phone: z.string().trim().max(20).optional(),
  password: z.string().min(MIN_PASSWORD, `পাসওয়ার্ড অন্তত ${MIN_PASSWORD} অক্ষরের হতে হবে।`).max(200),
});

async function uniqueSlug(name: string): Promise<string> {
  const base = slugify(name);
  const candidates = base && base.length >= 3 && !RESERVED_SLUGS.has(base) ? [base] : [];
  for (let i = 0; i < 5; i++) candidates.push(`${base && base.length >= 3 ? base : "shop"}-${randomToken(4).toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 5)}`);
  for (const c of candidates) {
    if (!(await db.shop.findUnique({ where: { slug: c }, select: { id: true } }))) return c;
  }
  return `shop-${Date.now().toString(36)}`;
}

export async function signupAction(_prev: ActionState, form: FormData): Promise<ActionState> {
  if (!rateLimit(`signup:${await clientIp()}`, 10, 60 * 60 * 1000)) {
    return { error: "অনেকবার চেষ্টা হয়েছে। কিছুক্ষণ পরে আবার চেষ্টা করুন।" };
  }
  const parsed = signupSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "তথ্য ঠিক নেই।" };
  const { name, shop, email, phone, password } = parsed.data;

  if (await db.user.findUnique({ where: { email }, select: { id: true } })) {
    return { error: "এই ইমেইল দিয়ে আগেই অ্যাকাউন্ট আছে। লগ ইন করুন।" };
  }

  const user = await db.user.create({
    data: {
      name,
      email,
      phone: phone || null,
      passwordHash: await hashPassword(password),
      role: "OWNER",
      shop: { create: { name: shop, slug: await uniqueSlug(shop), tagline: "আমাদের দোকানে স্বাগতম" } },
    },
  });
  await createSession(user.id);
  redirect("/dashboard");
}

const loginSchema = z.object({
  email: z.string().trim().toLowerCase().min(1, "ইমেইল দিন।"),
  password: z.string().min(1, "পাসওয়ার্ড দিন।"),
});

export async function loginAction(_prev: ActionState, form: FormData): Promise<ActionState> {
  const parsed = loginSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "তথ্য ঠিক নেই।" };
  const { email, password } = parsed.data;

  const ip = await clientIp();
  if (!rateLimit(`login:${ip}`, 30, 15 * 60 * 1000) || !rateLimit(`login:${email}`, 8, 15 * 60 * 1000)) {
    return { error: "অনেকবার ভুল চেষ্টা হয়েছে। ১৫ মিনিট পরে আবার চেষ্টা করুন।" };
  }

  const user = await db.user.findUnique({ where: { email } });
  const ok = await verifyPassword(password, user?.passwordHash ?? DUMMY_HASH);
  if (!user || !ok) return { error: "ইমেইল বা পাসওয়ার্ড মিলছে না।" };
  if (user.status !== "ACTIVE") return { error: "এই অ্যাকাউন্ট এখন বন্ধ আছে। Dokanbee সাপোর্টে যোগাযোগ করুন।" };

  await createSession(user.id);
  redirect(user.role === "SUPER_ADMIN" ? "/admin" : "/dashboard");
}

export async function logoutAction() {
  await destroySession();
  redirect("/");
}
