import Link from "next/link";
import { PageHead } from "@/components/dashboard/Shell";
import { PlatformGlyph } from "@/components/PlatformGlyph";
import { bnDateTime, bnDigits, taka } from "@/lib/bn";
import { platformClass, platformShort } from "@/lib/labels";
import { db } from "@/server/db";
import { requireOwner } from "@/server/guards";
import { monthStart, PLAN_LIMITS } from "@/server/plans";
import { addDemoAccountsAction } from "@/server/actions/accounts";
import { Submit } from "@/components/dashboard/ui";

export default async function Overview() {
  const { shop } = await requireOwner();
  const [accounts, scheduled, postedCount, monthPosts, unread, newOrders, monthSales] = await Promise.all([
    db.socialAccount.findMany({ where: { shopId: shop.id, connected: true }, orderBy: { createdAt: "asc" } }),
    db.post.findMany({
      where: { shopId: shop.id, status: "SCHEDULED" },
      orderBy: { scheduledAt: "asc" },
      take: 4,
      include: { targets: { include: { account: { select: { platform: true } } } } },
    }),
    db.post.count({ where: { shopId: shop.id, status: { in: ["PUBLISHED", "PARTIAL"] } } }),
    db.post.count({ where: { shopId: shop.id, createdAt: { gte: monthStart() } } }),
    db.conversation.findMany({
      where: { shopId: shop.id, unread: true },
      orderBy: { lastMessageAt: "desc" },
      take: 5,
      include: { account: { select: { platform: true } }, messages: { orderBy: { sentAt: "desc" }, take: 1 } },
    }),
    db.order.count({ where: { shopId: shop.id, status: "NEW" } }),
    db.order.aggregate({ where: { shopId: shop.id, createdAt: { gte: monthStart() }, status: { not: "CANCELLED" } }, _sum: { total: true } }),
  ]);
  const limits = PLAN_LIMITS[shop.plan];

  return (
    <>
      <PageHead title="আজকের দোকান" sub="পোস্ট, মেসেজ, অর্ডার আর ওয়েবসাইট, এক নজরে।" />

      <div className="db-stats">
        <Link className="db-stat" href="/dashboard/post"><small>নির্ধারিত পোস্ট</small><b>{bnDigits(scheduled.length)}</b></Link>
        <Link className="db-stat" href="/dashboard/inbox"><small>উত্তর বাকি</small><b>{bnDigits(unread.length)}</b></Link>
        <Link className="db-stat" href="/dashboard/orders"><small>নতুন অর্ডার</small><b>{bnDigits(newOrders)}</b></Link>
        <Link className="db-stat" href="/dashboard/orders"><small>এই মাসের বিক্রি</small><b style={{ fontSize: 24, marginTop: 6 }}>{taka(monthSales._sum.total ?? 0)}</b></Link>
      </div>

      <div className="db-two">
        <div className="db-grid">
          <section className="db-card">
            <h2>সামনের পোস্ট</h2>
            {scheduled.length === 0 ? (
              <p className="db-empty">কোনো পোস্ট নির্ধারিত নেই।</p>
            ) : (
              <ul className="db-list">
                {scheduled.map((p) => (
                  <li className="db-post" key={p.id}>
                    <div style={{ flex: 1 }}>
                      <p>{p.text.length > 110 ? p.text.slice(0, 110) + "…" : p.text}</p>
                      <div className="db-row">
                        {p.targets.map((t) => (
                          <span key={t.id} className={`db-tag ${platformClass[t.account.platform]}`}>{platformShort[t.account.platform]}</span>
                        ))}
                        <time dateTime={p.scheduledAt.toISOString()}>{bnDateTime(p.scheduledAt.toISOString())}</time>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
            <div className="db-row" style={{ marginTop: 14 }}>
              <Link className="btn sm" href="/dashboard/post">নতুন পোস্ট লিখুন</Link>
              <small style={{ color: "var(--mut)" }}>
                এই মাসে {bnDigits(monthPosts)}/{bnDigits(limits.postsPerMonth)}টা পোস্ট · মোট পোস্ট হয়েছে {bnDigits(postedCount)}টা
              </small>
            </div>
          </section>

          <section className="db-card">
            <h2>উত্তর দেওয়া বাকি</h2>
            {unread.length === 0 ? (
              <p className="db-empty">সব মেসেজের উত্তর দেওয়া হয়েছে।</p>
            ) : (
              <ul className="db-list">
                {unread.map((c) => (
                  <li key={c.id}>
                    <Link href={`/dashboard/inbox?c=${c.id}`} className="db-conv unread" style={{ textDecoration: "none" }}>
                      <span className="db-who">
                        <b>{c.customerName}</b>{" "}
                        <span className={`db-tag ${platformClass[c.account.platform]}`}>
                          {platformShort[c.account.platform]}{c.kind === "COMMENT" ? " কমেন্ট" : ""}
                        </span>
                        <small>{c.messages[0]?.text}</small>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        <section className="db-card">
          <h2>যুক্ত পেজ ও অ্যাকাউন্ট</h2>
          {accounts.length === 0 ? (
            <p className="db-empty">এখনো কোনো পেজ যুক্ত হয়নি।</p>
          ) : (
            <ul className="db-list">
              {accounts.map((a) => (
                <li className="db-acc" key={a.id}>
                  <PlatformGlyph k={platformClass[a.platform]} size={30} />
                  <div><b>{a.name}</b><small>{a.username ? "@" + a.username : a.platform === "FACEBOOK" ? "Facebook Page" : "Instagram"}</small></div>
                  <span className={a.isDemo ? "db-pill wait" : "db-pill ok"}>{a.isDemo ? "ডেমো" : "যুক্ত"}</span>
                </li>
              ))}
            </ul>
          )}
          <div className="db-row" style={{ marginTop: 14 }}>
            <Link className="btn sm" href="/dashboard/settings#accounts">পেজ যুক্ত করুন</Link>
            {accounts.length === 0 && (
              <form action={addDemoAccountsAction}>
                <Submit className="btn sm ghost">ডেমো পেজ দিয়ে চেষ্টা করুন</Submit>
              </form>
            )}
          </div>
          <p className="db-note">ডেমো পেজে পোস্ট বা উত্তর আসলে কোথাও যায় না, শুধু দেখায় কীভাবে কাজ করে।</p>
          <p className="db-note">
            আপনার ওয়েবসাইট: <Link href={`/s/${shop.slug}`}>/s/{shop.slug}</Link> {shop.published ? "(চালু)" : "(এখনো প্রকাশ হয়নি)"}
          </p>
        </section>
      </div>
    </>
  );
}
