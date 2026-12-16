import Link from "next/link";
import { taka } from "@/lib/bn";
import { db } from "@/server/db";
import { loadStore } from "./store";

export default async function StorePage({ params }: { params: Promise<{ slug: string }> }) {
  const { shop } = await loadStore((await params).slug);
  const products = await db.product.findMany({ where: { shopId: shop.id }, orderBy: { sortOrder: "asc" } });

  return (
    <>
      <section className="st-hero">
        <h1>{shop.tagline || `${shop.name}-এ স্বাগতম`}</h1>
        {shop.about && <p>{shop.about}</p>}
        <p className="st-cod">সারা দেশে ক্যাশ অন ডেলিভারি</p>
      </section>
      <section className="st-wrap" aria-label="প্রোডাক্ট">
        {products.length === 0 ? (
          <p className="st-empty">শীঘ্রই নতুন প্রোডাক্ট আসছে।</p>
        ) : (
          <ul className="st-grid">
            {products.map((p) => (
              <li key={p.id}>
                <Link href={`/s/${shop.slug}/p/${p.id}`} className="st-card">
                  <span className="st-img" style={p.imageId ? { backgroundImage: `url(/media/${p.imageId})` } : undefined} />
                  <span className="st-name">{p.name}</span>
                  <b>{taka(p.price)}</b>
                  {!p.inStock && <small className="st-out">স্টকে নেই</small>}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
