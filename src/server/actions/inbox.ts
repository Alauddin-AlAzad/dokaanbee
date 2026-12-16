"use server";

import { revalidatePath } from "next/cache";
import { db } from "../db";
import { requireOwner } from "../guards";
import { sendReply } from "../inbox";
import type { ActionState } from "./types";

export async function replyAction(_prev: ActionState, form: FormData): Promise<ActionState> {
  const { shop } = await requireOwner();
  const text = String(form.get("text") ?? "").trim();
  const conversationId = String(form.get("conversationId") ?? "");
  if (!text) return { error: "উত্তরে কিছু লিখুন।" };
  if (text.length > 2000) return { error: "উত্তর ২,০০০ অক্ষরের মধ্যে রাখুন।" };
  try {
    await sendReply(shop.id, conversationId, text);
  } catch (e) {
    revalidatePath("/dashboard", "layout");
    return { error: `পাঠানো যায়নি: ${e instanceof Error ? e.message : "অজানা সমস্যা"}` };
  }
  revalidatePath("/dashboard", "layout");
  return { ok: "পাঠানো হয়েছে।" };
}

export async function markUnreadAction(form: FormData) {
  const { shop } = await requireOwner();
  await db.conversation.updateMany({ where: { id: String(form.get("id")), shopId: shop.id }, data: { unread: true } });
  revalidatePath("/dashboard", "layout");
}

const SAMPLE = [
  { name: "রুমানা আক্তার", kind: "MESSAGE", text: "আপু, লাল জামদানিটার দাম কত?" },
  { name: "সাকিব হাসান", kind: "COMMENT", text: "ক্যাশ অন ডেলিভারি আছে? চট্টগ্রামে দিবেন?" },
  { name: "নুসরাত জাহান", kind: "MESSAGE", text: "থ্রি-পিসটা কি M সাইজে আছে?" },
] as const;

/** Fill the inbox of the demo accounts with a few made-up messages, so the owner can try it. */
export async function loadSampleMessagesAction() {
  const { shop } = await requireOwner();
  const accounts = await db.socialAccount.findMany({ where: { shopId: shop.id, isDemo: true, connected: true } });
  if (accounts.length === 0) return;
  const stamp = Date.now().toString(36);
  for (const [i, s] of SAMPLE.entries()) {
    const acc = accounts[i % accounts.length];
    const at = new Date(Date.now() - (SAMPLE.length - i) * 7 * 60_000);
    await db.conversation.create({
      data: {
        shopId: shop.id,
        accountId: acc.id,
        kind: s.kind,
        externalId: `demo_${stamp}_${i}`,
        customerName: s.name,
        lastMessageAt: at,
        messages: { create: [{ direction: "IN", text: s.text, externalId: `demo_${stamp}_${i}_m`, sentAt: at }] },
      },
    });
  }
  revalidatePath("/dashboard", "layout");
}
