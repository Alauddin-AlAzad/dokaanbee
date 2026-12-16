import { db } from "./db";
import { pageToken } from "./accounts";
import type { InboundEvent } from "./meta/webhook";
import { lookupName, replyToComment, sendDirectMessage } from "./meta/messaging";

/**
 * Save webhook events. Each event lands on every shop that connected that Page or
 * Instagram account (normally one). Duplicate deliveries are dropped by (conversation, externalId).
 */
export async function ingestEvents(events: InboundEvent[]) {
  let saved = 0;
  for (const ev of events) {
    const accounts = await db.socialAccount.findMany({
      where: { platform: ev.platform, externalId: ev.accountExternalId, connected: true, isDemo: false },
    });
    for (const acc of accounts) {
      let name = ev.customerName;
      if (!name && ev.kind === "MESSAGE") {
        const existing = await db.conversation.findUnique({
          where: { accountId_kind_externalId: { accountId: acc.id, kind: "MESSAGE", externalId: ev.threadId } },
          select: { customerName: true },
        });
        name = existing?.customerName ?? (acc.tokenEnc ? (await lookupName(ev.customerId, pageToken(acc))) ?? undefined : undefined);
      }
      const conv = await db.conversation.upsert({
        where: { accountId_kind_externalId: { accountId: acc.id, kind: ev.kind, externalId: ev.threadId } },
        create: {
          shopId: acc.shopId,
          accountId: acc.id,
          kind: ev.kind,
          externalId: ev.threadId,
          customerName: name || "গ্রাহক",
          customerExternalId: ev.customerId,
          postExternalId: ev.postId,
          lastMessageAt: ev.at,
        },
        update: { unread: true, lastMessageAt: ev.at },
      });
      const r = await db.message.createMany({
        data: [{ conversationId: conv.id, direction: "IN", text: ev.text.slice(0, 5000), externalId: ev.externalId, sentAt: ev.at }],
        skipDuplicates: true,
      });
      saved += r.count;
    }
  }
  return saved;
}

/** Send a reply from the owner. Demo accounts save it locally; real ones go through Meta. */
export async function sendReply(shopId: string, conversationId: string, text: string) {
  const conv = await db.conversation.findFirst({
    where: { id: conversationId, shopId },
    include: { account: true, messages: { where: { direction: "IN" }, orderBy: { sentAt: "desc" }, take: 1 } },
  });
  if (!conv) throw new Error("কথোপকথনটা পাওয়া যায়নি।");
  const acc = conv.account;
  let externalId: string | null = null;
  let error: string | null = null;
  try {
    if (!acc.isDemo) {
      const token = pageToken(acc);
      if (conv.kind === "MESSAGE") {
        const pageId = acc.platform === "INSTAGRAM" ? acc.pageId ?? acc.externalId : acc.externalId;
        externalId = await sendDirectMessage(pageId, token, conv.customerExternalId ?? conv.externalId, text);
      } else {
        const target = conv.messages[0]?.externalId ?? conv.externalId;
        externalId = await replyToComment(acc.platform, target, token, text);
      }
    }
  } catch (e) {
    error = (e instanceof Error ? e.message : String(e)).slice(0, 500);
  }
  await db.message.create({
    data: { conversationId: conv.id, direction: "OUT", text, externalId, status: error ? "FAILED" : "SENT", error },
  });
  await db.conversation.update({ where: { id: conv.id }, data: { unread: false, lastMessageAt: new Date() } });
  if (error) throw new Error(error);
}
