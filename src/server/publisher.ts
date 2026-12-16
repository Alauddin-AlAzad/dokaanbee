import { db } from "./db";
import { pageToken } from "./accounts";
import { mediaUrl } from "./media";
import { publishToFacebook, publishToInstagram } from "./meta/publish";

/** Posts stuck in PUBLISHING longer than this (a worker crashed) are picked up again. */
const STUCK_MS = 10 * 60 * 1000;

/**
 * Claim posts that are due. FOR UPDATE SKIP LOCKED means two workers running
 * at the same time never pick the same post.
 */
export async function claimDuePosts(limit = 20, onlyId?: string): Promise<string[]> {
  const stuckBefore = new Date(Date.now() - STUCK_MS);
  const rows = await db.$queryRaw<{ id: string }[]>`
    UPDATE "Post" SET status = 'PUBLISHING', "lockedAt" = now(), "updatedAt" = now()
    WHERE id IN (
      SELECT id FROM "Post"
      WHERE (
        (status = 'SCHEDULED' AND "scheduledAt" <= now())
        OR (status = 'PUBLISHING' AND "lockedAt" < ${stuckBefore})
      )
      AND (${onlyId ?? null}::text IS NULL OR id = ${onlyId ?? null}::text)
      ORDER BY "scheduledAt"
      LIMIT ${limit}
      FOR UPDATE SKIP LOCKED
    )
    RETURNING id`;
  return rows.map((r) => r.id);
}

/** Publish one claimed post to each of its accounts. Targets already published are skipped. */
export async function publishPost(postId: string) {
  const post = await db.post.findUnique({
    where: { id: postId },
    include: { targets: { include: { account: true } }, media: { select: { id: true, mime: true } } },
  });
  if (!post) return;

  for (const t of post.targets) {
    if (t.status === "PUBLISHED") continue;
    try {
      let externalId: string;
      const acc = t.account;
      if (!acc.connected) throw new Error("অ্যাকাউন্টটা ডিসকানেক্ট করা আছে।");
      if (acc.isDemo) {
        // Demo accounts never call Meta. They show how the flow works.
        if (acc.platform === "INSTAGRAM" && !post.media) throw new Error("Instagram-এ ছবি ছাড়া পোস্ট হয় না।");
        externalId = `demo_${t.id}`;
      } else if (acc.platform === "FACEBOOK") {
        externalId = await publishToFacebook(acc.externalId, pageToken(acc), {
          text: post.text,
          imageUrl: post.media ? mediaUrl(post.media.id) : undefined,
        });
      } else {
        if (post.media && post.media.mime !== "image/jpeg") throw new Error("Instagram শুধু JPG ছবি নেয়।");
        externalId = await publishToInstagram(acc.externalId, pageToken(acc), {
          text: post.text,
          imageUrl: post.media ? mediaUrl(post.media.id) : undefined,
        });
      }
      await db.postTarget.update({
        where: { id: t.id },
        data: { status: "PUBLISHED", externalId, error: null, publishedAt: new Date() },
      });
    } catch (e) {
      await db.postTarget.update({
        where: { id: t.id },
        data: { status: "FAILED", error: (e instanceof Error ? e.message : String(e)).slice(0, 500) },
      });
    }
  }

  const targets = await db.postTarget.findMany({ where: { postId }, select: { status: true } });
  const ok = targets.filter((t) => t.status === "PUBLISHED").length;
  const status = ok === targets.length ? "PUBLISHED" : ok === 0 ? "FAILED" : "PARTIAL";
  await db.post.update({
    where: { id: postId },
    data: { status, lockedAt: null, publishedAt: ok ? new Date() : null },
  });
}

/** One pass of the job runner: claim what is due and publish it. Returns how many posts ran. */
export async function runDuePosts(limit = 20): Promise<number> {
  const ids = await claimDuePosts(limit);
  for (const id of ids) await publishPost(id);
  return ids.length;
}
