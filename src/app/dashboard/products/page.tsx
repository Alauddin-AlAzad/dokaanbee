import { PageHead } from "@/components/dashboard/Shell";
import { Submit } from "@/components/dashboard/ui";
import { bnDigits, taka } from "@/lib/bn";
import { deleteProductAction, toggleStockAction } from "@/server/actions/shop";
import { db } from "@/server/db";
import { requireOwner } from "@/server/guards";
import { PLAN_LIMITS } from "@/server/plans";
import { AddProduct } from "./AddProduct";

export default async function ProductsPage() {
  const { shop } = await requireOwner();
  const products = await db.product.findMany({ where: { shopId: shop.id }, orderBy: { sortOrder: "asc" } });
  const limit = PLAN_LIMITS[shop.plan].products;

  return (
    <>
      <PageHead title="প্রোডাক্ট" sub={`আপনার ওয়েবসাইটে যা দেখা যাবে। ${bnDigits(products.length)}/${bnDigits(limit)}টা।`} />
      <div className="db-two">
        <section className="db-card">
          <h2>সব প্রোডাক্ট</h2>
          {products.length === 0 ? (
            <p className="db-empty">এখনো কোনো প্রোডাক্ট নেই। পাশের ফর্ম থেকে যোগ করুন।</p>
          ) : (
            <ul className="db-list">
              {products.map((p) => (
                <li className="db-prod2" key={p.id}>
                  {p.imageId ? <img className="db-thumb" src={`/media/${p.imageId}`} alt="" /> : <span className="db-thumb" aria-hidden="true" />}
                  <div>
                    <b>{p.name}</b>
                    <small>{taka(p.price)} · {p.inStock ? "স্টকে আছে" : "স্টকে নেই"}</small>
                  </div>
                  <form action={toggleStockAction}>
                    <input type="hidden" name="id" value={p.id} />
                    <Submit className="db-linkbtn" pendingText="…">{p.inStock ? "স্টক শেষ" : "স্টকে আছে"}</Submit>
                  </form>
                  <form action={deleteProductAction}>
                    <input type="hidden" name="id" value={p.id} />
                    <Submit className="db-x" pendingText="…" aria-label={`${p.name} মুছুন`} title="মুছুন">×</Submit>
                  </form>
                </li>
              ))}
            </ul>
          )}
        </section>
        <AddProduct />
      </div>
    </>
  );
}
