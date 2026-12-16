import { safeEqual } from "@/server/crypto";
import { ingestEvents } from "@/server/inbox";
import { metaConfig } from "@/server/meta/config";
import { parseWebhook, verifySignature } from "@/server/meta/webhook";

export const dynamic = "force-dynamic";

/** Meta checks the webhook once with a GET when you set it up in the app dashboard. */
export async function GET(req: Request) {
  const cfg = metaConfig();
  const p = new URL(req.url).searchParams;
  const token = p.get("hub.verify_token") ?? "";
  if (cfg?.verifyToken && p.get("hub.mode") === "subscribe" && safeEqual(token, cfg.verifyToken)) {
    return new Response(p.get("hub.challenge") ?? "", { headers: { "Content-Type": "text/plain" } });
  }
  return new Response("Forbidden", { status: 403 });
}

/** New messages and comments. Every request must carry Meta's signature made with the app secret. */
export async function POST(req: Request) {
  const raw = await req.text();
  if (!verifySignature(raw, req.headers.get("x-hub-signature-256"))) return new Response("Bad signature", { status: 401 });
  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return new Response("Bad JSON", { status: 400 });
  }
  const events = parseWebhook(body as Parameters<typeof parseWebhook>[0]);
  await ingestEvents(events);
  return new Response("EVENT_RECEIVED");
}
