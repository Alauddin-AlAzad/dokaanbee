"use client";

import Link from "next/link";
import { PageHead } from "@/components/dashboard/Shell";
import { useDemoStore } from "@/components/dashboard/DemoStore";
import { PlatformGlyph } from "@/components/PlatformGlyph";
import { bnDateTime, bnDigits } from "@/lib/bn";
import { platformShort } from "@/lib/mock-data";

export default function Overview() {
  const { accounts, posts, conversations, site, resetDemo } = useDemoStore();
  const scheduled = posts.filter((p) => p.status === "scheduled");
  const posted = posts.filter((p) => p.status === "posted");
  const unread = conversations.filter((c) => c.unread);
  const accName = (id: string) => accounts.find((a) => a.id === id);

  return (
    <>
      <PageHead
        title="আজকের দোকান"
        sub="পোস্ট, মেসেজ আর ওয়েবসাইট, এক নজরে।"
        action={<span className="db-demo">সব তথ্য নমুনা (ডেমো)</span>}
      />

      <div className="db-stats">
        <Link className="db-stat" href="/dashboard/post"><small>নির্ধারিত পোস্ট</small><b>{bnDigits(scheduled.length)}</b></Link>
        <Link className="db-stat" href="/dashboard/post"><small>পোস্ট হয়েছে</small><b>{bnDigits(posted.length)}</b></Link>
        <Link className="db-stat" href="/dashboard/inbox"><small>উত্তর বাকি</small><b>{bnDigits(unread.length)}</b></Link>
        <Link className="db-stat" href="/dashboard/website"><small>ওয়েবসাইট</small><b style={{ fontSize: 20, marginTop: 10 }}>{site?.published ? "চালু (ডেমো)" : "খসড়া"}</b></Link>
      </div>

      <div className="db-two">
        <div className="db-grid">
          <section className="db-card">
            <h2>সামনের পোস্ট</h2>
            {scheduled.length === 0 ? (
              <p className="db-empty">কোনো পোস্ট নির্ধারিত নেই।</p>
            ) : (
              <ul className="db-list">
                {scheduled.slice(0, 4).map((p) => (
                  <li className="db-post" key={p.id}>
                    <div style={{ flex: 1 }}>
                      <p>{p.text.length > 110 ? p.text.slice(0, 110) + "…" : p.text}</p>
                      <div className="db-row">
                        {p.accountIds.map((id) => {
                          const a = accName(id);
                          return a ? <span key={id} className={`db-tag ${a.platform}`}>{platformShort[a.platform]}</span> : null;
                        })}
                        <time dateTime={p.scheduledAt}>{bnDateTime(p.scheduledAt)}</time>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
            <div className="db-row" style={{ marginTop: 14 }}>
              <Link className="btn sm" href="/dashboard/post">নতুন পোস্ট লিখুন</Link>
            </div>
          </section>

          <section className="db-card">
            <h2>উত্তর দেওয়া বাকি</h2>
            {unread.length === 0 ? (
              <p className="db-empty">সব মেসেজের উত্তর দেওয়া হয়েছে। 🎉</p>
            ) : (
              <ul className="db-list">
                {unread.map((c) => (
                  <li key={c.id}>
                    <Link href={`/dashboard/inbox?c=${c.id}`} className="db-conv unread" style={{ textDecoration: "none" }}>
                      <span className="db-av" style={{ background: c.color }}>{c.initial}</span>
                      <span className="db-who">
                        <b>{c.customer}</b> <span className={`db-tag ${c.platform}`}>{platformShort[c.platform]}{c.kind === "comment" ? " কমেন্ট" : ""}</span>
                        <small>{c.messages[c.messages.length - 1]?.text}</small>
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
          <ul className="db-list">
            {accounts.map((a) => (
              <li className="db-acc" key={a.id}>
                <PlatformGlyph k={a.platform} size={30} />
                <div><b>{a.name}</b><small>{a.handle}</small></div>
                <span className={a.connected ? "db-pill ok" : "db-pill off"}>{a.connected ? "যুক্ত (ডেমো)" : "যুক্ত নয়"}</span>
              </li>
            ))}
          </ul>
          <button className="btn sm" type="button" disabled style={{ marginTop: 14, width: "100%" }}>
            Facebook Page আর Instagram যুক্ত করুন (শীঘ্রই)
          </button>
          <p className="db-note">আসল সংযোগ পরের ধাপে আসবে। এখন যা দেখছেন সব নমুনা অ্যাকাউন্ট।</p>
          <button className="db-linkbtn" type="button" onClick={resetDemo} style={{ marginTop: 10 }}>ডেমো তথ্য আবার শুরু থেকে</button>
        </section>
      </div>
    </>
  );
}
