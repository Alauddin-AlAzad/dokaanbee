import { PageHead } from "@/components/dashboard/Shell";
import { Submit } from "@/components/dashboard/ui";
import { bnDateTime } from "@/lib/bn";
import { platformClass, platformShort, postStatusLabel } from "@/lib/labels";
import { cancelPostAction, retryPostAction } from "@/server/actions/posts";
import { db } from "@/server/db";
import { requireOwner } from "@/server/guards";
import { Composer } from "./Composer";

export default async function PostPage() {
  const { shop } = await requireOwner();
  const [accounts, posts] = await Promise.all([
    db.socialAccount.findMany({ where: { shopId: shop.id, connected: true }, orderBy: { createdAt: "asc" } }),
    db.post.findMany({
      where: { shopId: shop.id },
      orderBy: { scheduledAt: "desc" },
      take: 50,
      include: { targets: { include: { account: { select: { platform: true, name: true } } } } },
    }),
  ]);

  return (
    <>
      <PageHead title="এক ক্লিকে পোস্ট" sub="একবার লিখুন, সব পেজে একসাথে যাবে। সময় ঠিক করে দিলে সময়মতো নিজে থেকে যাবে।" />

      <Composer
        accounts={accounts.map((a) => ({ id: a.id, platform: a.platform, name: a.name, isDemo: a.isDemo }))}
      />

      <section className="db-card" style={{ marginTop: 16 }}>
        <h2>সব পোস্ট</h2>
        {posts.length === 0 ? (
          <p className="db-empty">এখনো কোনো পোস্ট নেই।</p>
        ) : (
          <ul className="db-list">
            {posts.map((p) => {
              const [label, tone] = postStatusLabel[p.status];
              return (
                <li className="db-post" key={p.id}>
                  {p.mediaId && <img className="db-postimg" src={`/media/${p.mediaId}`} alt="" />}
                  <div style={{ flex: 1 }}>
                    <p>{p.text}</p>
                    <div className="db-row">
                      <span className={`db-pill ${tone}`}>{label}</span>
                      {p.targets.map((t) => (
                        <span key={t.id} className={`db-tag ${platformClass[t.account.platform]}`} title={t.account.name}>
                          {platformShort[t.account.platform]}{t.status === "FAILED" ? " ✕" : ""}
                        </span>
                      ))}
                      <time dateTime={p.scheduledAt.toISOString()}>{bnDateTime(p.scheduledAt.toISOString())}</time>
                    </div>
                    {p.targets.filter((t) => t.error).map((t) => (
                      <small key={t.id} className="db-err-line">{t.account.name}: {t.error}</small>
                    ))}
                  </div>
                  {p.status === "SCHEDULED" && (
                    <form action={cancelPostAction}>
                      <input type="hidden" name="id" value={p.id} />
                      <Submit className="db-x" pendingText="…" aria-label="এই পোস্ট বাতিল করুন" title="বাতিল">×</Submit>
                    </form>
                  )}
                  {(p.status === "FAILED" || p.status === "PARTIAL") && (
                    <form action={retryPostAction}>
                      <input type="hidden" name="id" value={p.id} />
                      <Submit className="btn sm ghost" pendingText="চেষ্টা চলছে…">আবার চেষ্টা</Submit>
                    </form>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </>
  );
}
