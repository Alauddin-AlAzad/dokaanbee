import { notFound } from "next/navigation";
import { cache } from "react";
import { db } from "@/server/db";
import { getCurrentUser } from "@/server/session";

/**
 * Load a shop for its public page. Unpublished shops, and shops whose owner is suspended,
 * are hidden from everyone except their own owner (who sees a preview).
 */
export const loadStore = cache(async (slug: string) => {
  const shop = await db.shop.findUnique({
    where: { slug },
    include: { owner: { select: { status: true } } },
  });
  if (!shop) notFound();
  const visible = shop.published && shop.owner.status === "ACTIVE";
  let preview = false;
  if (!visible) {
    const me = await getCurrentUser();
    if (me?.id !== shop.ownerId) notFound();
    preview = true;
  }
  return { shop, preview };
});
