import Link from "next/link";
import { PageHead } from "@/components/dashboard/Shell";
import { Icon } from "@/components/dashboard/Icons";
import { Submit } from "@/components/dashboard/ui";
import { bnDateTime, bnDigits } from "@/lib/bn";
import { avatarColor, platformClass, platformName, platformShort } from "@/lib/labels";
import { addDemoAccountsAction } from "@/server/actions/accounts";
import { loadSampleMessagesAction, markUnreadAction } from "@/server/actions/inbox";
import { db } from "@/server/db";
import { requireOwner } from "@/server/guards";
import type { Prisma } from "@/generated/prisma/client";
import { ReplyBox } from "./ReplyBox";

const filters = [
  { id: "all", label: "সব" },
  { id: "unread", label: "উত্তর বাকি" },
  { id: "fb", label: "Facebook" },
  { id: "ig", label: "Instagram" },
  { id: "comment", label: "কমেন্ট" },
] as const;

type FilterId = (typeof filters)[number]["id"];

export default async function InboxPage({ searchParams }: { searchParams: Promise<{ f?: string; c?: string }> }) {
  const { shop } = await requireOwner();
  const sp = await searchParams;
  const filter: FilterId = filters.some((f) => f.id === sp.f) ? (sp.f as FilterId) : "all";

  const where: Prisma.ConversationWhereInput = { shopId: shop.id };
  if (filter === "unread") where.unread = true;
  if (filter === "fb") where.account = { platform: "FACEBOOK" };
  if (filter === "ig") where.account = { platform: "INSTAGRAM" };
  if (filter === "comment") where.kind = "COMMENT";

  const [list, unreadCount, accountCount, demoCount] = await Promise.all([
    db.conversation.findMany({
      where,
      orderBy: { lastMessageAt: "desc" },
      take: 100,
      include: { account: { select: { platform: true, name: true } }, messages: { orderBy: { sentAt: "desc" }, take: 1 } },
    }),
    db.conversation.count({ where: { shopId: shop.id, unread: true } }),
    db.socialAccount.count({ where: { shopId: shop.id, connected: true } }),
    db.socialAccount.count({ where: { shopId: shop.id, connected: true, isDemo: true } }),
  ]);

  // Opening a conversation marks it read. Scoped to this shop.
  const open = sp.c
    ? await db.conversation.findFirst({
        where: { id: sp.c, shopId: shop.id },
        include: { account: true, messages: { orderBy: { sentAt: "asc" }, take: 200 } },
      })
    : null;
  if (open?.unread) await db.conversation.update({ where: { id: open.id }, data: { unread: false } });

  const q = (extra: Record<string, string | undefined>) => {
    const p = new URLSearchParams();
    const next = { f: filter === "all" ? undefined : filter, ...extra };
    for (const [k, v] of Object.entries(next)) if (v) p.set(k, v);
    const s = p.toString();
    return `/dashboard/inbox${s ? "?" + s : ""}`;
  };
  const lastIn = open?.messages.filter((m) => m.direction === "IN").at(-1);

  return (
    <>
      <PageHead
        title="এক ইনবক্স"
        sub={unreadCount ? `${bnDigits(unreadCount)}টা কথোপকথনের উত্তর বাকি।` : "সব মেসেজের উত্তর দেওয়া হয়েছে।"}
        action={
          demoCount > 0 ? (
            <form action={loadSampleMessagesAction}>
              <Submit className="btn sm ghost">ডেমো মেসেজ আনুন</Submit>
            </form>
          ) : undefined
        }
      />

      {accountCount === 0 && (
        <section className="db-card" style={{ marginBottom: 16 }}>
          <h2>মেসেজ আসবে যুক্ত পেজ থেকে</h2>
          <p className="db-empty">Facebook Page বা Instagram যুক্ত করলে মেসেজ আর কমেন্ট এখানে একসাথে আসবে।</p>
          <div className="db-row">
            <Link className="btn sm" href="/dashboard/settings#accounts">পেজ যুক্ত করুন</Link>
            <form action={addDemoAccountsAction}><Submit className="btn sm ghost">ডেমো পেজ দিয়ে চেষ্টা করুন</Submit></form>
          </div>
        </section>
      )}

      <div className={open ? "db-inbox has-open" : "db-inbox"}>
        <div className="db-convs">
          <nav className="db-filters" aria-label="মেসেজ বাছাই">
            {filters.map((f) => (
              <Link key={f.id} href={q({ f: f.id === "all" ? undefined : f.id })} aria-current={filter === f.id ? "page" : undefined}
                className="db-filter">{f.label}</Link>
            ))}
          </nav>
          {list.length === 0 ? (
            <p className="db-empty" style={{ padding: 16 }}>এখানে কোনো মেসেজ নেই।</p>
          ) : (
            <ul className="db-convlist">
              {list.map((c) => {
                const last = c.messages[0];
                const isUnread = c.unread && c.id !== open?.id;
                return (
                  <li key={c.id}>
                    <Link href={q({ c: c.id })} className={isUnread ? "db-conv unread" : "db-conv"} aria-current={c.id === open?.id ? "true" : undefined} style={{ textDecoration: "none" }}>
                      <span className="db-av" style={{ background: avatarColor(c.customerName) }}>{c.customerName.slice(0, 1)}</span>
                      <span className="db-who">
                        <b>{c.customerName}</b>{" "}
                        <span className={`db-tag ${platformClass[c.account.platform]}`}>{platformShort[c.account.platform]}{c.kind === "COMMENT" ? " কমেন্ট" : ""}</span>
                        <small>{last?.direction === "OUT" ? "আপনি: " : ""}{last?.text}</small>
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div className="db-thread">
          {!open ? (
            <p className="db-empty" style={{ margin: "auto", padding: 24 }}>বাঁ দিক থেকে একটা মেসেজ বাছুন।</p>
          ) : (
            <>
              <div className="db-thread-head">
                <Link className="db-back" href={q({})} aria-label="সব মেসেজে ফিরে যান"><Icon name="back" size={18} /></Link>
                <span className="db-av" style={{ background: avatarColor(open.customerName) }}>{open.customerName.slice(0, 1)}</span>
                <div style={{ flex: 1 }}>
                  <b>{open.customerName}</b>
                  <small style={{ display: "block", color: "var(--mut)" }}>
                    {platformName[open.account.platform]} {open.kind === "COMMENT" ? "কমেন্ট" : "মেসেজ"} · {open.account.name}
                  </small>
                </div>
                <form action={markUnreadAction}>
                  <input type="hidden" name="id" value={open.id} />
                  <Submit className="db-linkbtn" pendingText="…">অপঠিত রাখুন</Submit>
                </form>
              </div>
              <div className="db-msgs" aria-live="polite">
                {open.messages.map((m) => (
                  <div key={m.id} className={m.direction === "OUT" ? "db-bub me" : "db-bub them"}>
                    {m.text}
                    <small>{bnDateTime(m.sentAt.toISOString())}{m.status === "FAILED" ? " · যায়নি" : ""}</small>
                  </div>
                ))}
              </div>
              <ReplyBox key={open.id} conversationId={open.id} lastCustomerText={lastIn?.text ?? ""} isDemo={open.account.isDemo}
                isComment={open.kind === "COMMENT"} />
            </>
          )}
        </div>
      </div>
    </>
  );
}
