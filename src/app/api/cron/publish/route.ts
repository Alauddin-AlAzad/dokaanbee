import { safeEqual } from "@/server/crypto";
import { runDuePosts } from "@/server/publisher";

export const dynamic = "force-dynamic";

/**
 * Publish posts that are due. Call it every minute from a scheduler
 * (for example a server cron job) with:  Authorization: Bearer $CRON_SECRET
 * Or run `npm run worker` instead, which does the same in a loop.
 */
async function handle(req: Request) {
  const secret = process.env.CRON_SECRET;
  const auth = req.headers.get("authorization") ?? "";
  if (!secret || !safeEqual(auth, `Bearer ${secret}`)) return new Response("Unauthorized", { status: 401 });
  const ran = await runDuePosts(50);
  return Response.json({ ran });
}

export const GET = handle;
export const POST = handle;
