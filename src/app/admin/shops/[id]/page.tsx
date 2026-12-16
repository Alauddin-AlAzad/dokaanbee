import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHead } from "@/components/dashboard/Shell";
import { Submit } from "@/components/dashboard/ui";
import { bnDateTime, bnDigits, taka } from "@/lib/bn";
import { planLabel, platformName } from "@/lib/labels";
import { setPlanAction, setShopPublishedAction, setUserStatusAction } from "@/server/actions/admin";
import { db } from "@/server/db";
import { requireSuperAdmin } from "@/server/guards";
import { monthStart, PLAN_LIMITS, PLANS } from "@/server/plans";

export default async function AdminShop({ params }: { params: Promise<{ id: string }> }) {
  const admin = await requireSuperAdmin();
  const { id } = await params;
  const shop = await db.shop.findUnique({
    where: { id },
    include: {
      owner: { select: { id: true, name: true, email: true, phone: true, status: true, role: true, createdAt: true, lastLoginAt: true } },
      accounts: { where: { connected: true } },
      _count: { select: { products: true, orders: true, conversations: true } },
    },
  });
  if (!shop) notFound();
  const [postsMonth, sales, log] = await Promise.all([
    db.post.count({ where: { shopId: shop.id, createdAt: { gte: monthStart() } } }),
    db.order.aggregate({ where: { shopId: shop.id, status: { not: "CANCELLED" } }, _sum: { total: true } }),
    db.auditLog.findMany({ where: { targetId: { in: [shop.id, shop.owner.id] } }, orderBy: { createdAt: "desc" }, take: 10, include: { actor: { select: { email: true } } } }),
  ]);
  const limits = PLAN_LIMITS[shop.plan];
  const active = shop.owner.status === "ACTIVE";
  const canSuspend = shop.owner.id !== admin.id && shop.owner.role !== "SUPER_ADMIN";

  return (
    <>
      <PageHead title={shop.name} sub={`/s/${shop.slug}`} action={<Link className="btn sm ghost" href="/admin/shops">← সব দোকান</Link>} />
      <div className="db-two">
        <div className="db-grid">
          <section className="db-card">
            <h2>মালিক</h2>
            <dl className="db-kv">
              <dt>নাম</dt><dd>{shop.owner.name}</dd>
              <dt>ইমেইল</dt><dd>{shop.owner.email}</dd>
              <dt>ফোন</dt><dd>{shop.owner.phone || "নেই"}</dd>
              <dt>যোগ দিয়েছেন</dt><dd>{bnDateTime(shop.owner.createdAt.toISOString())}</dd>
              <dt>শেষ লগইন</dt><dd>{shop.owner.lastLoginAt ? bnDateTime(shop.owner.lastLoginAt.toISOString()) : "এখনো না"}</dd>
              <dt>অবস্থা</dt><dd><span className={active ? "db-pill ok" : "db-pill bad"}>{active ? "চালু" : "বন্ধ"}</span></dd>
            </dl>
            {canSuspend && (
              <form action={setUserStatusAction} style={{ marginTop: 14 }}>
                <input type="hidden" name="userId" value={shop.owner.id} />
                <input type="hidden" name="status" value={active ? "SUSPENDED" : "ACTIVE"} />
                <Submit className={active ? "btn sm dark" : "btn sm"}>{active ? "অ্যাকাউন্ট বন্ধ করুন" : "অ্যাকাউন্ট আবার চালু করুন"}</Submit>
                <p className="db-note">{active ? "বন্ধ করলে মালিক সাথে সাথে লগ আউট হবেন, ওয়েবসাইটও লুকিয়ে যাবে।" : "চালু করলে মালিক আবার লগ ইন করতে পারবেন।"}</p>
              </form>
            )}
          </section>
          <section className="db-card">
            <h2>যুক্ত পেজ</h2>
            {shop.accounts.length === 0 ? <p className="db-empty">কোনো পেজ যুক্ত নেই।</p> : (
              <ul className="db-list">
                {shop.accounts.map((a) => (
                  <li key={a.id} className="db-acc"><div><b>{a.name}</b><small>{platformName[a.platform]}{a.isDemo ? " · ডেমো" : ""}</small></div></li>
                ))}
              </ul>
            )}
          </section>
        </div>
        <div className="db-grid">
          <section className="db-card">
            <h2>প্ল্যান আর ব্যবহার</h2>
            <dl className="db-kv">
              <dt>প্ল্যান</dt><dd>{planLabel[shop.plan]}</dd>
              <dt>এই মাসের পোস্ট</dt><dd>{bnDigits(postsMonth)}/{bnDigits(limits.postsPerMonth)}</dd>
              <dt>প্রোডাক্ট</dt><dd>{bnDigits(shop._count.products)}/{bnDigits(limits.products)}</dd>
              <dt>অর্ডার</dt><dd>{bnDigits(shop._count.orders)}টা, {taka(sales._sum.total ?? 0)}</dd>
              <dt>কথোপকথন</dt><dd>{bnDigits(shop._count.conversations)}টা</dd>
              <dt>ওয়েবসাইট</dt><dd>{shop.published ? "চালু" : "প্রকাশ হয়নি"}</dd>
            </dl>
            <form action={setPlanAction} className="db-row" style={{ marginTop: 14 }}>
              <input type="hidden" name="shopId" value={shop.id} />
              <label className="visually-hidden" htmlFor="plan">প্ল্যান</label>
              <select id="plan" name="plan" defaultValue={shop.plan} className="db-select" style={{ width: "auto" }}>
                {PLANS.map((p) => <option key={p} value={p}>{planLabel[p]}</option>)}
              </select>
              <Submit className="btn sm ghost">প্ল্যান বদলান</Submit>
            </form>
            {shop.published && (
              <form action={setShopPublishedAction} style={{ marginTop: 10 }}>
                <input type="hidden" name="shopId" value={shop.id} />
                <input type="hidden" name="published" value="false" />
                <Submit className="db-linkbtn">ওয়েবসাইট লুকিয়ে দিন</Submit>
              </form>
            )}
          </section>
          <section className="db-card">
            <h2>এই দোকানে অ্যাডমিনের কাজ</h2>
            {log.length === 0 ? <p className="db-empty">এখনো কিছু নেই।</p> : (
              <ul className="db-list">
                {log.map((l) => <li key={l.id}><small>{bnDateTime(l.createdAt.toISOString())} · {l.actor?.email ?? "?"} · {l.action}</small></li>)}
              </ul>
            )}
          </section>
        </div>
      </div>
    </>
  );
}
