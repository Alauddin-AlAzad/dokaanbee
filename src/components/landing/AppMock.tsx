"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import { Bee } from "../Sprite";

const tabs = [
  { id: "post", label: "এক ক্লিকে পোস্ট" },
  { id: "inbox", label: "এক ইনবক্স" },
] as const;

type TabId = (typeof tabs)[number]["id"];

/** The post + inbox mock-up shown on the landing page. Sample content only. */
export function AppMock() {
  const [tab, setTab] = useState<TabId>("post");
  const refs = useRef<Record<string, HTMLButtonElement | null>>({});

  const onKey = (e: KeyboardEvent, i: number) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault();
    const next = tabs[(i + (e.key === "ArrowRight" ? 1 : tabs.length - 1)) % tabs.length];
    setTab(next.id);
    refs.current[next.id]?.focus();
  };

  return (
    <div className="app">
      <div className="tabs" role="tablist" aria-label="Dokanbee-র অংশগুলো">
        {tabs.map((t, i) => (
          <button
            key={t.id}
            ref={(el) => { refs.current[t.id] = el; }}
            role="tab"
            id={`t-${t.id}`}
            aria-controls={`p-${t.id}`}
            aria-selected={tab === t.id}
            tabIndex={tab === t.id ? 0 : -1}
            onClick={() => setTab(t.id)}
            onKeyDown={(e) => onKey(e, i)}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="pane" id="p-post" role="tabpanel" aria-labelledby="t-post" hidden={tab !== "post"}>
        <div className="pl">
          <p className="lbl">কোথায় যাবে</p>
          <div className="accts">
            <span className="acct">● রুমার শাড়িঘর · FB</span>
            <span className="acct">● rumas.sharee · IG</span>
            <span className="acct off">○ দোকানের নোটিস</span>
          </div>
          <p className="lbl">লিখুন</p>
          <div className="box">নতুন জামদানি এসেছে! ঈদের আগে অর্ডার করলে ঢাকার ভেতর ডেলিভারি ফ্রি। ইনবক্সে &quot;দাম&quot; লিখুন 🌸</div>
          <span className="ai">✦ AI দিয়ে আরও ২টা ক্যাপশন বানান</span>
          <div className="row">
            <span className="lbl" style={{ margin: 0 }}>শুক্রবার, সন্ধ্যা ৮:০০</span>
            <button className="btn mini" type="button" tabIndex={-1} aria-hidden="true">সব জায়গায় পোস্ট করুন</button>
          </div>
        </div>
        <div className="pr">
          <p className="lbl">প্রিভিউ</p>
          <div className="post">
            <div className="img"><Bee size={90} /></div>
            <div className="cap"><b>রুমার শাড়িঘর</b><br />নতুন জামদানি এসেছে! ঈদের আগে অর্ডার করলে…</div>
          </div>
        </div>
      </div>

      <div className="pane" id="p-inbox" role="tabpanel" aria-labelledby="t-inbox" hidden={tab !== "inbox"}>
        <div className="pl" style={{ padding: 12 }}>
          <div className="msg on"><span className="av" style={{ background: "#FFD23F" }}>স</span><div><b>সাদিয়া</b> <span className="tag" style={{ background: "#1877F2" }}>FB</span><small>লাল শাড়িটার দাম কত?</small></div></div>
          <div className="msg"><span className="av" style={{ background: "#F4A6C8" }}>ত</span><div><b>তানভীর</b> <span className="tag" style={{ background: "#D6249F" }}>IG</span><small>ক্যাশ অন ডেলিভারি আছে?</small></div></div>
          <div className="msg"><span className="av" style={{ background: "#D9B3F5" }}>ন</span><div><b>নাদিয়া</b> <span className="tag" style={{ background: "#1877F2" }}>FB কমেন্ট</span><small>সাইজ চার্ট দিবেন প্লিজ</small></div></div>
        </div>
        <div className="pr">
          <p className="lbl">সাদিয়া · Facebook</p>
          <div className="bub them">লাল শাড়িটার দাম কত?</div>
          <div className="bub me">আপু, এটা ২,৪৫০ টাকা। ঢাকায় ডেলিভারি ফ্রি। অর্ডার নিশ্চিত করবো?</div>
          <span className="ai">✦ AI উত্তর সাজিয়ে দিয়েছে, পাঠানোর আগে দেখে নিন</span>
        </div>
      </div>
    </div>
  );
}
