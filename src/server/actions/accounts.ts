"use server";

import { revalidatePath } from "next/cache";
import { db } from "../db";
import { requireOwner } from "../guards";
import { PLAN_LIMITS } from "../plans";

/** Add a demo Facebook Page and Instagram account that never call Meta. */
export async function addDemoAccountsAction() {
  const { shop } = await requireOwner();
  const have = await db.socialAccount.count({ where: { shopId: shop.id, connected: true } });
  if (have + 2 > PLAN_LIMITS[shop.plan].accounts) return;
  for (const platform of ["FACEBOOK", "INSTAGRAM"] as const) {
    await db.socialAccount.upsert({
      where: { shopId_platform_externalId: { shopId: shop.id, platform, externalId: `demo-${platform.toLowerCase()}` } },
      create: {
        shopId: shop.id,
        platform,
        externalId: `demo-${platform.toLowerCase()}`,
        name: platform === "FACEBOOK" ? `${shop.name} (ডেমো পেজ)` : `${shop.name} (ডেমো Instagram)`,
        username: platform === "INSTAGRAM" ? "demo.shop" : null,
        isDemo: true,
      },
      update: { connected: true },
    });
  }
  revalidatePath("/dashboard", "layout");
}

export async function disconnectAccountAction(form: FormData) {
  const { shop } = await requireOwner();
  // The token is dropped too, so nothing can be posted with it any more.
  await db.socialAccount.updateMany({
    where: { id: String(form.get("id")), shopId: shop.id },
    data: { connected: false, tokenEnc: null },
  });
  revalidatePath("/dashboard", "layout");
}
