import { PageHead } from "@/components/dashboard/Shell";
import { bnDateTime } from "@/lib/bn";
import { db } from "@/server/db";
import { requireSuperAdmin } from "@/server/guards";

const actionLabel: Record<string, string> = {
  "user.suspend": "অ্যাকাউন্ট বন্ধ",
  "user.enable": "অ্যাকাউন্ট চালু",
  "shop.plan": "প্ল্যান বদল",
  "shop.publish": "ওয়েবসাইট চালু",
  "shop.unpublish": "ওয়েবসাইট লুকানো",
};

export default async function AuditPage() {
  await requireSuperAdmin();
  const log = await db.auditLog.findMany({ orderBy: { createdAt: "desc" }, take: 200, include: { actor: { select: { email: true } } } });
  return (
    <>
      <PageHead title="কাজের খাতা" sub="অ্যাডমিনরা কে কখন কী বদলেছেন।" />
      <section className="db-card db-scroll">
        {log.length === 0 ? <p className="db-empty">এখনো কিছু নেই।</p> : (
          <table className="db-table">
            <thead><tr><th>সময়</th><th>কে</th><th>কাজ</th><th>কোথায়</th></tr></thead>
            <tbody>
              {log.map((l) => (
                <tr key={l.id}>
                  <td><small>{bnDateTime(l.createdAt.toISOString())}</small></td>
                  <td>{l.actor?.email ?? "?"}</td>
                  <td>{actionLabel[l.action] ?? l.action}{l.details ? ` (${JSON.stringify(l.details)})` : ""}</td>
                  <td><small>{l.targetType} {l.targetId}</small></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </>
  );
}
