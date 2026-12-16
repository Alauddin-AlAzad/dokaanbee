import Link from "next/link";
import { PageHead } from "@/components/dashboard/Shell";
import { bnDateTime, bnDigits } from "@/lib/bn";
import { planLabel } from "@/lib/labels";
import { db } from "@/server/db";
import { requireSuperAdmin } from "@/server/guards";
import type { Prisma } from "@/generated/prisma/client";

export default async function AdminShops({ searchParams }: { searchParams: Promise<{ q?: string; status?: string }> }) {
  await requireSuperAdmin();
  const { q = "", status } = await searchParams;
  const term = q.trim().slice(0, 80);
  const where: Prisma.ShopWhereInput = {};
  if (term) {
    where.OR = [
      { name: { contains: term, mode: "insensitive" } },
      { slug: { contains: term.toLowerCase() } },
      { owner: { email: { contains: term.toLowerCase() } } },
      { owner: { name: { contains: term, mode: "insensitive" } } },
    ];
  }
  if (status === "SUSPENDED" || status === "ACTIVE") where.owner = { status };

  const shops = await db.shop.findMany({
    where,
    orderBy: { createdAt: "desc" },
    take: 200,
    include: {
      owner: { select: { name: true, email: true, status: true, lastLoginAt: true } },
      _count: { select: { posts: true, products: true, orders: true } },
    },
  });

  return (
    <>
      <PageHead title="দোকান ও গ্রাহক" sub={`${bnDigits(shops.length)}টা দোকান দেখাচ্ছে।`} />
      <form className="db-search" role="search">
        <label className="visually-hidden" htmlFor="q">খুঁজুন</label>
        <input id="q" name="q" className="db-input" defaultValue={term} placeholder="দোকানের নাম, ঠিকানা বা ইমেইল" />
        <select name="status" defaultValue={status ?? ""} className="db-select" style={{ width: "auto" }} aria-label="অবস্থা">
          <option value="">সব</option>
          <option value="ACTIVE">চালু</option>
          <option value="SUSPENDED">বন্ধ</option>
        </select>
        <button className="btn sm" type="submit">খুঁজুন</button>
      </form>
      <section className="db-card db-scroll">
        {shops.length === 0 ? <p className="db-empty">কিছু পাওয়া যায়নি।</p> : (
          <table className="db-table">
            <thead>
              <tr><th>দোকান</th><th>মালিক</th><th>প্ল্যান</th><th>অবস্থা</th><th>পোস্ট / প্রোডাক্ট / অর্ডার</th><th>শেষ লগইন</th></tr>
            </thead>
            <tbody>
              {shops.map((s) => (
                <tr key={s.id}>
                  <td><Link href={`/admin/shops/${s.id}`}><b>{s.name}</b></Link><br /><small>/s/{s.slug}</small></td>
                  <td>{s.owner.name}<br /><small>{s.owner.email}</small></td>
                  <td>{planLabel[s.plan]}</td>
                  <td><span className={s.owner.status === "ACTIVE" ? "db-pill ok" : "db-pill bad"}>{s.owner.status === "ACTIVE" ? "চালু" : "বন্ধ"}</span></td>
                  <td>{bnDigits(s._count.posts)} / {bnDigits(s._count.products)} / {bnDigits(s._count.orders)}</td>
                  <td><small>{s.owner.lastLoginAt ? bnDateTime(s.owner.lastLoginAt.toISOString()) : "এখনো না"}</small></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </>
  );
}
