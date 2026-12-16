import { graph } from "./graph";

/**
 * Reply to a Messenger or Instagram Direct conversation through the Page.
 * Meta allows normal replies within 24 hours of the customer's last message.
 */
export async function sendDirectMessage(pageId: string, pageToken: string, recipientId: string, text: string): Promise<string> {
  const r = await graph<{ message_id: string }>(`${pageId}/messages`, {
    method: "POST",
    token: pageToken,
    params: {
      recipient: JSON.stringify({ id: recipientId }),
      message: JSON.stringify({ text }),
      messaging_type: "RESPONSE",
    },
  });
  return r.message_id;
}

/** Reply under a comment. Facebook: /{comment-id}/comments. Instagram: /{comment-id}/replies. */
export async function replyToComment(platform: "FACEBOOK" | "INSTAGRAM", commentId: string, pageToken: string, text: string): Promise<string> {
  const edge = platform === "FACEBOOK" ? "comments" : "replies";
  const r = await graph<{ id: string }>(`${commentId}/${edge}`, { method: "POST", token: pageToken, params: { message: text } });
  return r.id;
}

/** Best-effort name lookup for a customer id (PSID or IGSID). */
export async function lookupName(userId: string, pageToken: string): Promise<string | null> {
  try {
    const r = await graph<{ name?: string; username?: string }>(userId, { token: pageToken, params: { fields: "name,username" } });
    return r.name || r.username || null;
  } catch {
    return null;
  }
}
