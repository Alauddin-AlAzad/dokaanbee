"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { PageHead } from "@/components/dashboard/Shell";
import { useDemoStore } from "@/components/dashboard/DemoStore";
import { Icon } from "@/components/dashboard/Icons";
import { bnDateTime, bnDigits } from "@/lib/bn";
import { demoReplyIdea, platformLabel, platformShort, type Conversation } from "@/lib/mock-data";

type Filter = "all" | "unread" | "fb" | "ig" | "comment";

const filters: { id: Filter; label: string }[] = [
  { id: "all", label: "সব" },
  { id: "unread", label: "উত্তর বাকি" },
  { id: "fb", label: "Facebook" },
  { id: "ig", label: "Instagram" },
  { id: "comment", label: "কমেন্ট" },
];

const match = (c: Conversation, f: Filter) =>
  f === "all" ? true : f === "unread" ? c.unread : f === "comment" ? c.kind === "comment" : c.platform === f;

function Inbox() {
  const router = useRouter();
  const params = useSearchParams();
  const openId = params.get("c");
  const { conversations, setConversations } = useDemoStore();
  const [filter, setFilter] = useState<Filter>("all");
  const [draft, setDraft] = useState("");
  const endRef = useRef<HTMLDivElement>(null);

  const list = useMemo(() => conversations.filter((c) => match(c, filter)), [conversations, filter]);
  const open = conversations.find((c) => c.id === openId) ?? null;

  // Opening a conversation marks it as read.
  useEffect(() => {
    if (open?.unread) {
      setConversations((all) => all.map((c) => (c.id === open.id ? { ...c, unread: false } : c)));
    }
    setDraft("");
  }, [open?.id]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end" });
  }, [open?.messages.length]);

  const select = (id: string | null) => router.replace(id ? `/dashboard/inbox?c=${id}` : "/dashboard/inbox", { scroll: false });

  const send = () => {
    if (!open || !draft.trim()) return;
    const msg = { id: "m" + Date.now(), from: "shop" as const, text: draft.trim(), at: new Date().toISOString() };
    setConversations((all) => all.map((c) => (c.id === open.id ? { ...c, unread: false, messages: [...c.messages, msg] } : c)));
    setDraft("");
  };

  const lastCustomer = open ? [...open.messages].reverse().find((m) => m.from === "customer") : undefined;
  const unreadCount = conversations.filter((c) => c.unread).length;

  return (
    <>
      <PageHead
        title="এক ইনবক্স"
        sub={unreadCount ? `${bnDigits(unreadCount)}টা মেসেজের উত্তর বাকি।` : "সব মেসেজের উত্তর দেওয়া হয়েছে।"}
        action={<span className="db-demo">ডেমো: উত্তর আসলে কাউকে যায় না</span>}
      />

      <div className={open ? "db-inbox has-open" : "db-inbox"}>
        <div className="db-convs">
          <div className="db-filters" role="group" aria-label="মেসেজ বাছাই">
            {filters.map((f) => (
              <button key={f.id} type="button" aria-pressed={filter === f.id} onClick={() => setFilter(f.id)}>{f.label}</button>
            ))}
          </div>
          {list.length === 0 ? (
            <p className="db-empty" style={{ padding: 16 }}>এখানে কোনো মেসেজ নেই।</p>
          ) : (
            <ul className="db-convlist">
              {list.map((c) => {
                const last = c.messages[c.messages.length - 1];
                return (
                  <li key={c.id}>
                    <button type="button" className={c.unread ? "db-conv unread" : "db-conv"} aria-current={c.id === openId ? "true" : undefined} onClick={() => select(c.id)}>
                      <span className="db-av" style={{ background: c.color }}>{c.initial}</span>
                      <span className="db-who">
                        <b>{c.customer}</b> <span className={`db-tag ${c.platform}`}>{platformShort[c.platform]}{c.kind === "comment" ? " কমেন্ট" : ""}</span>
                        <small>{last?.from === "shop" ? "আপনি: " : ""}{last?.text}</small>
                      </span>
                    </button>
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
                <button type="button" className="db-back" aria-label="সব মেসেজে ফিরে যান" onClick={() => select(null)}><Icon name="back" size={18} /></button>
                <span className="db-av" style={{ background: open.color }}>{open.initial}</span>
                <div>
                  <b>{open.customer}</b>
                  <small style={{ display: "block", color: "var(--mut)" }}>{platformLabel[open.platform]} {open.kind === "comment" ? "কমেন্ট" : "মেসেজ"}</small>
                </div>
              </div>
              <div className="db-msgs" aria-live="polite">
                {open.messages.map((m) => (
                  <div key={m.id} className={m.from === "shop" ? "db-bub me" : "db-bub them"}>
                    {m.text}
                    <small>{bnDateTime(m.at)}</small>
                  </div>
                ))}
                <div ref={endRef} />
              </div>
              <form className="db-compose" onSubmit={(e) => { e.preventDefault(); send(); }}>
                <label className="visually-hidden" htmlFor="reply">উত্তর লিখুন</label>
                <textarea id="reply" className="db-textarea" value={draft} onChange={(e) => setDraft(e.target.value)}
                  placeholder="উত্তর লিখুন…"
                  onKeyDown={(e) => { if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) { e.preventDefault(); send(); } }} />
                <div className="db-row db-space">
                  <button type="button" className="db-ai" onClick={() => setDraft(demoReplyIdea(lastCustomer?.text ?? ""))}>
                    <Icon name="spark" size={16} /> AI উত্তর সাজাও (নমুনা)
                  </button>
                  <button className="btn sm" type="submit" disabled={!draft.trim()}>পাঠান</button>
                </div>
                <small style={{ color: "var(--mut)" }}>AI শুধু উত্তর সাজিয়ে দেয়, পাঠানোর আগে আপনি দেখে নেন।</small>
              </form>
            </>
          )}
        </div>
      </div>
    </>
  );
}

export default function InboxPage() {
  return (
    <Suspense fallback={null}>
      <Inbox />
    </Suspense>
  );
}
