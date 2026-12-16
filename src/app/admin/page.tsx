import Link from "next/link";
import { PageHead } from "@/components/dashboard/Shell";
import { bnDateTime, bnDigits, taka } from "@/lib/bn";
import { planLabel } from "@/lib/labels";
import { db } from "@/server/db";
import { requireSuperAdmin } from "@/server/guards";
import { isMetaConfigured } from "@/server/meta/config";
import { monthStart } from "@/server/plans";

export default async function AdminHome() {
  await requireSuperAdmin();
  const since = monthStart();
  const week = new Date(Date.now() - 7 * 864e5);
  const [shops, published, suspended, newShops, plans, postsMonth, failedMonth, accounts, orders, sales, recent] = await Promise.all([
    db.shop.count(),
    db.shop.count({ where: { published: true } }),
    db.user.count({ where: { role: "OWNER", status: "SUSPENDED" } }),
    db.shop.count({ where: { createdAt: { gte: week } } }),
    db.shop.groupBy({ by: ["plan"], _count: true }),
    db.post.count({ where: { createdAt: { gte: since } } }),
    db.post.count({ where: { createdAt: { gte: since }, status: { in: ["FAILED", "PARTIAL"] } } }),
    db.socialAccount.count({ where: { connected: true, isDemo: false } }),
    db.order.count({ where: { createdAt: { gte: since } } }),
    db.order.aggregate({ where: { createdAt: { gte: since }, status: { not: "CANCELLED" } }, _sum: { total: true } }),
    db.shop.findMany({ orderBy: { createdAt: "desc" }, take: 6, include: { owner: { select: { name: true, status: true } } } }),
  ]);

  return (
    <>
      <PageHead title="সারসংক্ষেপ" sub="সব দোকান আর ব্যবহারের হিসাব।" />
      <div className="db-stats">
        <Link className="db-stat" href="/admin/shops"><small>মোট দোকান</small><b>{bnDigits(shops)}</b></Link>
        <div className="db-stat"><small>ওয়েবসাইট চালু</small><b>{bnDigits(published)}</b></div>
        <div className="db-stat"><small>গত ৭ দিনে নতুন</small><b>{bnDigits(newShops)}</b></div>
        <Link className="db-stat" href="/admin/shops?status=SUSPENDED"><small>বন্ধ করা অ্যাকাউন্ট</small><b>{bnDigits(suspended)}</b></Link>
      </div>
      <div className="db-stats">
        <div className="db-stat"><small>এই মাসের পোস্ট</small><b>{bnDigits(postsMonth)}</b></div>
        <div className="db-stat"><small>যে পোস্টে সমস্যা</small><b>{bnDigits(failedMonth)}</b></div>
        <div className="db-stat"><small>এই মাসের অর্ডার</small><b>{bnDigits(orders)}</b></div>
        <div className="db-stat"><small>অর্ডারের মোট টাকা</small><b style={{ fontSize: 24, marginTop: 6 }}>{taka(sales._sum.total ?? 0)}</b></div>
      </div>
      <div className="db-two">
        <section className="db-card">
          <h2>নতুন দোকান</h2>
          {recent.length === 0 ? <p className="db-empty">এখনো কোনো দোকান নেই।</p> : (
            <ul className="db-list">
              {recent.map((s) => (
                <li key={s.id} className="db-acc">
                  <div><Link href={`/admin/shops/${s.id}`}><b>{s.name}</b></Link><small>{s.owner.name} · {bnDateTime(s.createdAt.toISOString())}</small></div>
                  <span className={s.owner.status === "ACTIVE" ? "db-pill ok" : "db-pill bad"}>{s.owner.status === "ACTIVE" ? "চালু" : "বন্ধ"}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
        <section className="db-card">
          <h2>প্ল্যান অনুযায়ী</h2>
          <dl className="db-kv">
            {(["FREE", "SHOP", "BUSINESS"] as const).map((p) => (
              <div key={p} style={{ display: "contents" }}>
                <dt>{planLabel[p]}</dt>
                <dd>{bnDigits(plans.find((x) => x.plan === p)?._count ?? 0)}টা দোকান</dd>
              </div>
            ))}
            <dt>যুক্ত আসল পেজ</dt><dd>{bnDigits(accounts)}টা</dd>
            <dt>Meta সংযোগ</dt><dd>{isMetaConfigured() ? "চাবি বসানো আছে" : "চাবি বসানো হয়নি"}</dd>
          </dl>
        </section>
      </div>
    </>
  );
}
