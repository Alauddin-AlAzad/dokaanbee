"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "../db";
import { MIN_PASSWORD, hashPassword, verifyPassword } from "../password";
import { requireUser } from "../guards";
import type { ActionState } from "./types";

const profileSchema = z.object({
  name: z.string().trim().min(1, "নাম দিন।").max(80),
  phone: z.string().trim().max(20),
});

export async function updateProfileAction(_prev: ActionState, form: FormData): Promise<ActionState> {
  const user = await requireUser();
  const parsed = profileSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { error: parsed.error.issues[0]?.message };
  await db.user.update({ where: { id: user.id }, data: { name: parsed.data.name, phone: parsed.data.phone || null } });
  revalidatePath("/", "layout");
  return { ok: "সেভ হয়েছে।" };
}

export async function changePasswordAction(_prev: ActionState, form: FormData): Promise<ActionState> {
  const user = await requireUser();
  const current = String(form.get("current") ?? "");
  const next = String(form.get("next") ?? "");
  if (next.length < MIN_PASSWORD) return { error: `নতুন পাসওয়ার্ড অন্তত ${MIN_PASSWORD} অক্ষরের হতে হবে।` };
  const row = await db.user.findUnique({ where: { id: user.id }, select: { passwordHash: true } });
  if (!row || !(await verifyPassword(current, row.passwordHash))) return { error: "এখনকার পাসওয়ার্ড মিলছে না।" };
  await db.user.update({ where: { id: user.id }, data: { passwordHash: await hashPassword(next) } });
  return { ok: "পাসওয়ার্ড বদলানো হয়েছে।" };
}
