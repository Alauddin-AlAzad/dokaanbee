"use server";

import { revalidatePath } from "next/cache";
import { db } from "../db";
import { requireOwner } from "../guards";
import { saveUpload, UploadError } from "../media";
import { monthStart, PLAN_LIMITS } from "../plans";
import { claimDuePosts, publishPost } from "../publisher";
import type { ActionState } from "./types";

const IG_CAPTION_LIMIT = 2200;

export async function createPostAction(_prev: ActionState, form: FormData): Promise<ActionState> {
  const { shop } = await requireOwner();
  const text = String(form.get("text") ?? "").trim();
  const accountIds = form.getAll("accounts").map(String);
  const now = form.get("when") === "now";
  const scheduledAt = now ? new Date() : new Date(String(form.get("scheduledAt") ?? ""));

  if (accountIds.length === 0) return { error: "অন্তত একটা পেজ বা অ্যাকাউন্ট বাছুন।" };
  if (!text) return { error: "পোস্টে কিছু লিখুন।" };
  if (text.length > 60000) return { error: "লেখাটা অনেক বড়।" };
  if (Number.isNaN(scheduledAt.getTime())) return { error: "সময়টা ঠিক নেই।" };
  if (!now && scheduledAt.getTime() < Date.now() - 60_000) return { error: "ভবিষ্যতের কোনো সময় বাছুন।" };

  // Only this shop's own connected accounts count, whatever ids the form sends.
  const accounts = await db.socialAccount.findMany({ where: { id: { in: accountIds }, shopId: shop.id, connected: true } });
  if (accounts.length !== new Set(accountIds).size) return { error: "একটা অ্যাকাউন্ট আর যুক্ত নেই। পেজটা রিফ্রেশ করুন।" };

  const used = await db.post.count({ where: { shopId: shop.id, createdAt: { gte: monthStart() } } });
  const limit = PLAN_LIMITS[shop.plan].postsPerMonth;
  if (used >= limit) return { error: `এই মাসের ${limit}টা পোস্টের সীমা শেষ। প্ল্যান বাড়াতে Dokanbee-র সাথে যোগাযোগ করুন।` };

  let media: { id: string; mime: string } | null = null;
  try {
    media = await saveUpload(shop.id, form.get("image"));
  } catch (e) {
    if (e instanceof UploadError) return { error: e.message };
    throw e;
  }
  const hasIg = accounts.some((a) => a.platform === "INSTAGRAM");
  if (hasIg && !media) return { error: "Instagram-এ ছবি ছাড়া পোস্ট হয় না। একটা ছবি দিন, অথবা Instagram বাদ দিন।" };
  if (hasIg && media && media.mime !== "image/jpeg") return { error: "Instagram শুধু JPG ছবি নেয়। JPG ছবি দিন।" };
  if (hasIg && text.length > IG_CAPTION_LIMIT) return { error: "Instagram ক্যাপশন ২,২০০ অক্ষরের বেশি হতে পারে না।" };

  const post = await db.post.create({
    data: {
      shopId: shop.id,
      text,
      mediaId: media?.id,
      scheduledAt,
      targets: { create: accounts.map((a) => ({ accountId: a.id })) },
    },
  });

  revalidatePath("/dashboard", "layout");
  if (now) {
    const [claimed] = await claimDuePosts(1, post.id);
    if (claimed) await publishPost(claimed);
    const done = await db.post.findUnique({ where: { id: post.id }, select: { status: true } });
    if (done?.status === "PUBLISHED") return { ok: "পোস্ট হয়ে গেছে।" };
    if (done?.status === "PARTIAL") return { error: "কিছু জায়গায় পোস্ট হয়েছে, কিছু জায়গায় হয়নি। নিচের তালিকায় কারণ দেখুন।" };
    return { error: "পোস্ট হয়নি। নিচের তালিকায় কারণ দেখুন।" };
  }
  return { ok: "পোস্ট নির্ধারিত হয়েছে। সময় হলে নিজে থেকেই চলে যাবে।" };
}

export async function cancelPostAction(form: FormData) {
  const { shop } = await requireOwner();
  await db.post.deleteMany({ where: { id: String(form.get("id")), shopId: shop.id, status: "SCHEDULED" } });
  revalidatePath("/dashboard", "layout");
}

/** Try failed targets again now. */
export async function retryPostAction(form: FormData) {
  const { shop } = await requireOwner();
  const id = String(form.get("id"));
  const r = await db.post.updateMany({
    where: { id, shopId: shop.id, status: { in: ["FAILED", "PARTIAL"] } },
    data: { status: "SCHEDULED", scheduledAt: new Date() },
  });
  if (r.count) {
    await db.postTarget.updateMany({ where: { postId: id, status: "FAILED" }, data: { status: "PENDING", error: null } });
    const [claimed] = await claimDuePosts(1, id);
    if (claimed) await publishPost(claimed);
  }
  revalidatePath("/dashboard", "layout");
}
