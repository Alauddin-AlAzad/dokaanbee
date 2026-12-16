import Link from "next/link";
import { PageHead } from "@/components/dashboard/Shell";
import { Submit } from "@/components/dashboard/ui";
import { bnDateTime, bnDigits, taka } from "@/lib/bn";
import { orderStatusLabel } from "@/lib/labels";
import { setOrderStatusAction } from "@/server/actions/orders";
import { db } from "@/server/db";
import { requireOwner } from "@/server/guards";

export default async function OrdersPage() {
  const { shop } = await requireOwner();
  const orders = await db.order.findMany({
    where: { shopId: shop.id },
    orderBy: { createdAt: "desc" },
    take: 100,
    include: { items: true },
  });

  return (
    <>
      <PageHead title="অর্ডার" sub="ওয়েবসাইট থেকে আসা ক্যাশ অন ডেলিভারি অর্ডার।" />
      {orders.length === 0 ? (
        <section className="db-card">
          <p className="db-empty">এখনো কোনো অর্ডার আসেনি।</p>
          {!shop.published && <Link className="btn sm" href="/dashboard/website">ওয়েবসাইট প্রকাশ করুন</Link>}
        </section>
      ) : (
        <ul className="db-list">
          {orders.map((o) => (
            <li key={o.id} className="db-order db-card" style={{ padding: 16 }}>
              <header>
                <b>অর্ডার #{bnDigits(o.number)} · {taka(o.total)}</b>
                <span className={o.status === "NEW" ? "db-pill wait" : o.status === "CANCELLED" ? "db-pill off" : "db-pill ok"}>
                  {orderStatusLabel[o.status]}
                </span>
              </header>
              <div>{o.items.map((i) => `${i.name} × ${bnDigits(i.qty)}`).join(", ")}</div>
              <small style={{ color: "var(--mut)" }}>
                {o.customerName} · <a href={`tel:${o.phone}`}>{o.phone}</a> · {bnDateTime(o.createdAt.toISOString())}
              </small>
              <div>{o.address}</div>
              {o.note && <small>নোট: {o.note}</small>}
              <form action={setOrderStatusAction} className="db-row">
                <input type="hidden" name="id" value={o.id} />
                <label className="visually-hidden" htmlFor={`st-${o.id}`}>অবস্থা</label>
                <select id={`st-${o.id}`} name="status" defaultValue={o.status} className="db-select" style={{ width: "auto" }}>
                  {Object.entries(orderStatusLabel).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                </select>
                <Submit className="btn sm ghost" pendingText="…">বদলান</Submit>
              </form>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
