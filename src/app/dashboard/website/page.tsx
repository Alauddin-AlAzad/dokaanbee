import { PageHead } from "@/components/dashboard/Shell";
import { Submit } from "@/components/dashboard/ui";
import { togglePublishAction } from "@/server/actions/shop";
import { db } from "@/server/db";
import { requireOwner } from "@/server/guards";
import { appUrl } from "@/server/meta/config";
import { WebsiteEditor } from "./WebsiteEditor";

export default async function WebsitePage() {
  const { shop } = await requireOwner();
  const products = await db.product.findMany({ where: { shopId: shop.id }, orderBy: { sortOrder: "asc" }, take: 6 });
  const publicUrl = `${appUrl()}/s/${shop.slug}`;

  return (
    <>
      <PageHead
        title="নিজের ওয়েবসাইট"
        sub="লোগো দিন বা থিম বাছুন, দোকানের তথ্য দিন। ডান পাশে সাথে সাথে দেখবেন।"
        action={
          <form action={togglePublishAction}>
            <Submit className={shop.published ? "btn sm ghost" : "btn sm"}>{shop.published ? "প্রকাশ বন্ধ করুন" : "ওয়েবসাইট প্রকাশ করুন"}</Submit>
          </form>
        }
      />
      <p className={shop.published ? "db-ok" : "db-note"} role="status" style={{ marginTop: -8, marginBottom: 16 }}>
        {shop.published ? (
          <>ওয়েবসাইট চালু আছে: <a href={`/s/${shop.slug}`} target="_blank" rel="noreferrer">{publicUrl}</a></>
        ) : (
          "এখনো প্রকাশ হয়নি। প্রকাশ করলে যে কেউ লিংক দিয়ে দেখতে আর অর্ডার করতে পারবে।"
        )}
      </p>

      <WebsiteEditor
        shop={{
          name: shop.name, slug: shop.slug, tagline: shop.tagline, about: shop.about, phone: shop.phone,
          primaryColor: shop.primaryColor, accentColor: shop.accentColor, themeKey: shop.themeKey,
          logo: shop.logoId ? `/media/${shop.logoId}` : null,
        }}
        products={products.map((p) => ({ id: p.id, name: p.name, price: p.price, image: p.imageId ? `/media/${p.imageId}` : null }))}
        host={appUrl().replace(/^https?:\/\//, "")}
      />
    </>
  );
}
