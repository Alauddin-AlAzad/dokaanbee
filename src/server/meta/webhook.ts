import { hmacSha256, safeEqual } from "../crypto";
import { metaConfig } from "./config";

/** Check the X-Hub-Signature-256 header Meta sends with every webhook. */
export function verifySignature(rawBody: string, header: string | null): boolean {
  const cfg = metaConfig();
  if (!cfg || !header?.startsWith("sha256=")) return false;
  return safeEqual(header.slice(7), hmacSha256(cfg.appSecret, rawBody));
}

export interface InboundEvent {
  platform: "FACEBOOK" | "INSTAGRAM";
  /** Page id or Instagram account id the event belongs to. */
  accountExternalId: string;
  kind: "MESSAGE" | "COMMENT";
  /** MESSAGE: customer id. COMMENT: id of the top-level comment (the thread). */
  threadId: string;
  customerId: string;
  customerName?: string;
  text: string;
  /** Message or comment id, used to drop duplicate deliveries. */
  externalId: string;
  postId?: string;
  at: Date;
}

interface Messaging {
  sender?: { id: string };
  recipient?: { id: string };
  timestamp?: number;
  message?: { mid?: string; text?: string; is_echo?: boolean; attachments?: unknown[] };
}

interface Change {
  field?: string;
  value?: {
    item?: string;
    verb?: string;
    comment_id?: string;
    parent_id?: string;
    post_id?: string;
    message?: string;
    text?: string;
    id?: string;
    created_time?: number;
    from?: { id: string; name?: string; username?: string };
    media?: { id: string };
  };
}

interface Payload {
  object?: string;
  entry?: { id: string; time?: number; messaging?: Messaging[]; changes?: Change[] }[];
}

/** Turn a webhook payload (object "page" or "instagram") into simple inbound events. Unknown parts are skipped. */
export function parseWebhook(body: Payload): InboundEvent[] {
  const platform = body.object === "page" ? "FACEBOOK" : body.object === "instagram" ? "INSTAGRAM" : null;
  if (!platform) return [];
  const out: InboundEvent[] = [];

  for (const entry of body.entry ?? []) {
    for (const m of entry.messaging ?? []) {
      if (!m.message || m.message.is_echo || !m.sender?.id || m.sender.id === entry.id) continue;
      const text = m.message.text ?? (m.message.attachments?.length ? "[ছবি বা ফাইল]" : "");
      if (!text || !m.message.mid) continue;
      out.push({
        platform,
        accountExternalId: entry.id,
        kind: "MESSAGE",
        threadId: m.sender.id,
        customerId: m.sender.id,
        text,
        externalId: m.message.mid,
        at: new Date(m.timestamp ?? Date.now()),
      });
    }

    for (const c of entry.changes ?? []) {
      const v = c.value;
      if (!v?.from?.id || v.from.id === entry.id) continue;
      if (platform === "FACEBOOK" && c.field === "feed" && v.item === "comment" && v.verb === "add" && v.comment_id) {
        const top = v.parent_id && v.parent_id !== v.post_id ? v.parent_id : v.comment_id;
        out.push({
          platform,
          accountExternalId: entry.id,
          kind: "COMMENT",
          threadId: top,
          customerId: v.from.id,
          customerName: v.from.name,
          text: v.message ?? "",
          externalId: v.comment_id,
          postId: v.post_id,
          at: new Date((v.created_time ?? Date.now() / 1000) * 1000),
        });
      }
      if (platform === "INSTAGRAM" && c.field === "comments" && v.id) {
        out.push({
          platform,
          accountExternalId: entry.id,
          kind: "COMMENT",
          threadId: v.parent_id ?? v.id,
          customerId: v.from.id,
          customerName: v.from.username,
          text: v.text ?? "",
          externalId: v.id,
          postId: v.media?.id,
          at: new Date(),
        });
      }
    }
  }
  return out.filter((e) => e.text);
}
