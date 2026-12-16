import Link from "next/link";
import { notFound } from "next/navigation";
import { taka } from "@/lib/bn";
import { db } from "@/server/db";
import { loadStore } from "../../store";
import { OrderForm } from "./OrderForm";

export default async function ProductPage({ params }: { params: Promise<{ slug: string; id: string }> }) {
  const { slug, id } = await params;
  const { shop, preview } = await loadStore(slug);
  const p = await db.product.findFirst({ where: { id, shopId: shop.id } });
  if (!p) notFound();

  return (
    <div className="st-wrap st-prod">
      <Link href={`/s/${shop.slug}`} className="st-back">← সব প্রোডাক্ট</Link>
      <div className="st-prodgrid">
        <div className="st-img big" style={p.imageId ? { backgroundImage: `url(/media/${p.imageId})` } : undefined} role="img" aria-label={p.name} />
        <div>
          <h1>{p.name}</h1>
          <p className="st-price">{taka(p.price)}</p>
          {p.description && <p className="st-desc">{p.description}</p>}
          {p.inStock ? (
            preview ? <p className="st-empty">প্রকাশ করার পর এখানে অর্ডার ফর্ম দেখা যাবে।</p> : <OrderForm productId={p.id} price={p.price} />
          ) : (
            <p className="st-out">দুঃখিত, এটা এখন স্টকে নেই।</p>
          )}
        </div>
      </div>
    </div>
  );
}
