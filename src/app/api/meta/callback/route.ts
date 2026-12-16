import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { NextRequest } from "next/server";
import { encryptSecret, safeEqual } from "@/server/crypto";
import { db } from "@/server/db";
import { requireOwner } from "@/server/guards";
import { exchangeCode, listPages, subscribePage } from "@/server/meta/oauth";
import { PLAN_LIMITS } from "@/server/plans";

export const dynamic = "force-dynamic";

/** Facebook sends the person back here after they pick their Pages. */
export async function GET(req: NextRequest) {
  const { shop } = await requireOwner();
  const jar = await cookies();
  const expected = jar.get("db_meta_state")?.value;
  jar.delete({ name: "db_meta_state", path: "/api/meta" });

  const params = req.nextUrl.searchParams;
  const state = params.get("state") ?? "";
  const code = params.get("code");
  if (!expected || !safeEqual(state, expected)) redirect("/dashboard/settings?meta=bad-state");
  if (!code) redirect("/dashboard/settings?meta=cancelled");

  let added = 0;
  let failed = false;
  try {
    const userToken = await exchangeCode(code);
    const pages = await listPages(userToken);
    const limit = PLAN_LIMITS[shop.plan].accounts;
    let have = await db.socialAccount.count({ where: { shopId: shop.id, connected: true, isDemo: false } });

    for (const page of pages) {
      const tokenEnc = encryptSecret(page.accessToken);
      const rows = [
        { platform: "FACEBOOK" as const, externalId: page.id, pageId: page.id, name: page.name, username: null as string | null },
        ...(page.instagram
          ? [{ platform: "INSTAGRAM" as const, externalId: page.instagram.id, pageId: page.id, name: page.instagram.name || page.name, username: page.instagram.username ?? null }]
          : []),
      ];
      for (const r of rows) {
        const existing = await db.socialAccount.findUnique({
          where: { shopId_platform_externalId: { shopId: shop.id, platform: r.platform, externalId: r.externalId } },
          select: { connected: true },
        });
        if (!existing?.connected && have >= limit) continue;
        await db.socialAccount.upsert({
          where: { shopId_platform_externalId: { shopId: shop.id, platform: r.platform, externalId: r.externalId } },
          create: { shopId: shop.id, ...r, tokenEnc },
          update: { name: r.name, username: r.username, pageId: r.pageId, tokenEnc, connected: true },
        });
        if (!existing?.connected) have++;
        added++;
      }
      try {
        await subscribePage(page.id, page.accessToken);
      } catch {
        failed = true; // posting still works; messages need the subscription
      }
    }
  } catch {
    redirect("/dashboard/settings?meta=error");
  }
  redirect(`/dashboard/settings?meta=${failed ? "partial" : "ok"}&n=${added}`);
}
