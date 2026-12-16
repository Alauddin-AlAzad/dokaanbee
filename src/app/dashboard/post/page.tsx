"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import { PageHead } from "@/components/dashboard/Shell";
import { useDemoStore } from "@/components/dashboard/DemoStore";
import { Icon } from "@/components/dashboard/Icons";
import { PlatformGlyph } from "@/components/PlatformGlyph";
import { Bee } from "@/components/Sprite";
import { bnDateTime, bnDigits } from "@/lib/bn";
import { demoCaptionIdeas, platformShort, type Post } from "@/lib/mock-data";

/** Instagram allows captions up to 2,200 characters. */
const IG_CAPTION_LIMIT = 2200;

const toLocalInput = (d: Date) => {
  const off = d.getTimezoneOffset();
  return new Date(d.getTime() - off * 60000).toISOString().slice(0, 16);
};

export default function PostPage() {
  const { accounts, posts, setPosts } = useDemoStore();
  const connected = accounts.filter((a) => a.connected);

  const [selected, setSelected] = useState<string[]>(connected.map((a) => a.id));
  const [text, setText] = useState("");
  const [ideas, setIdeas] = useState(false);
  const [image, setImage] = useState<{ url: string; name: string } | null>(null);
  const [when, setWhen] = useState<"now" | "later">("later");
  const [at, setAt] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    d.setHours(20, 0, 0, 0);
    return toLocalInput(d);
  });
  const [error, setError] = useState("");
  const [done, setDone] = useState("");

  useEffect(() => () => { if (image) URL.revokeObjectURL(image.url); }, [image]);

  const igSelected = selected.some((id) => accounts.find((a) => a.id === id)?.platform === "ig");
  const first = accounts.find((a) => a.id === selected[0]);

  const sorted = useMemo(
    () => [...posts].sort((a, b) => (b.scheduledAt || b.createdAt).localeCompare(a.scheduledAt || a.createdAt)),
    [posts],
  );

  const toggle = (id: string) =>
    setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));

  const submit = (e: FormEvent) => {
    e.preventDefault();
    setDone("");
    if (selected.length === 0) return setError("অন্তত একটা পেজ বা অ্যাকাউন্ট বাছুন।");
    if (!text.trim()) return setError("পোস্টে কিছু লিখুন।");
    if (igSelected && !image) return setError("Instagram-এ ছবি ছাড়া পোস্ট হয় না। একটা ছবি দিন, অথবা Instagram বাদ দিন।");
    if (igSelected && text.length > IG_CAPTION_LIMIT) return setError(`Instagram ক্যাপশন ${bnDigits("2,200")} অক্ষরের বেশি হতে পারে না।`);
    const scheduledAt = when === "now" ? new Date().toISOString() : new Date(at).toISOString();
    if (when === "later" && new Date(at).getTime() < Date.now()) return setError("ভবিষ্যতের কোনো সময় বাছুন।");

    const post: Post = {
      id: "p" + Date.now(),
      text: text.trim(),
      accountIds: selected,
      scheduledAt,
      status: when === "now" ? "posted" : "scheduled",
      createdAt: new Date().toISOString(),
      imageName: image?.name,
    };
    setPosts((p) => [post, ...p]);
    setError("");
    setText("");
    setImage(null);
    setIdeas(false);
    setDone(when === "now" ? "পোস্ট হয়ে গেছে (ডেমো, আসলে কোথাও যায়নি)।" : `পোস্ট নির্ধারিত হয়েছে: ${bnDateTime(scheduledAt)} (ডেমো)।`);
  };

  return (
    <>
      <PageHead title="এক ক্লিকে পোস্ট" sub="একবার লিখুন, সব পেজে একসাথে যাবে।" action={<span className="db-demo">ডেমো: আসলে কোথাও পোস্ট হয় না</span>} />

      <div className="db-two">
        <form className="db-card" onSubmit={submit} noValidate>
          <div className="db-field">
            <span className="db-label" id="where">কোথায় যাবে</span>
            <div className="db-row" role="group" aria-labelledby="where">
              {accounts.map((a) => (
                <label className="db-chk" key={a.id}>
                  <input type="checkbox" checked={selected.includes(a.id)} disabled={!a.connected} onChange={() => toggle(a.id)} />
                  <PlatformGlyph k={a.platform} size={18} />
                  {a.name}{!a.connected && " (যুক্ত নয়)"}
                </label>
              ))}
            </div>
          </div>

          <div className="db-field">
            <div className="db-row db-space" style={{ marginBottom: 8 }}>
              <label className="db-label" htmlFor="text" style={{ margin: 0 }}>লিখুন</label>
              <small style={{ color: igSelected && text.length > IG_CAPTION_LIMIT ? "var(--bad)" : "var(--mut)" }}>
                {bnDigits(text.length)} অক্ষর
              </small>
            </div>
            <textarea id="text" className="db-textarea" value={text} onChange={(e) => setText(e.target.value)}
              placeholder="যেমন: নতুন জামদানি এসেছে! ঢাকায় ডেলিভারি ফ্রি।" />
            <div className="db-row" style={{ marginTop: 10 }}>
              <button type="button" className="db-ai" onClick={() => setIdeas((v) => !v)} aria-expanded={ideas}>
                <Icon name="spark" size={16} /> AI দিয়ে ক্যাপশন
              </button>
              <label className="db-ai up" style={{ position: "relative" }}>
                <Icon name="image" size={16} /> {image ? "ছবি বদলান" : "ছবি দিন"}
                <input type="file" accept="image/*" onChange={(e) => {
                  const f = e.target.files?.[0];
                  e.target.value = "";
                  if (f) setImage({ url: URL.createObjectURL(f), name: f.name });
                }} />
              </label>
              {image && <button type="button" className="db-linkbtn" onClick={() => setImage(null)}>ছবি সরান</button>}
            </div>
            {ideas && (
              <div className="db-ideas">
                <small style={{ color: "var(--mut)" }}>নমুনা সাজেশন (AI এখনো যুক্ত হয়নি)। পছন্দেরটায় চাপ দিন:</small>
                {demoCaptionIdeas.map((c) => (
                  <button type="button" className="db-idea" key={c} onClick={() => { setText(c); setIdeas(false); }}>{c}</button>
                ))}
              </div>
            )}
          </div>

          <div className="db-field">
            <span className="db-label" id="when">কখন</span>
            <div className="db-row" role="radiogroup" aria-labelledby="when">
              <label className="db-chk"><input type="radio" name="when" checked={when === "now"} onChange={() => setWhen("now")} />এখনই</label>
              <label className="db-chk"><input type="radio" name="when" checked={when === "later"} onChange={() => setWhen("later")} />সময় ঠিক করুন</label>
              {when === "later" && (
                <input type="datetime-local" className="db-input" style={{ width: "auto" }} value={at}
                  min={toLocalInput(new Date())} onChange={(e) => setAt(e.target.value)} aria-label="পোস্টের সময়" />
              )}
            </div>
          </div>

          {error && <p className="db-err" role="alert">{error}</p>}
          {done && <p className="db-ok" role="status">{done}</p>}
          <button className="btn" type="submit">{when === "now" ? "সব জায়গায় পোস্ট করুন" : "পোস্ট নির্ধারণ করুন"}</button>
        </form>

        <section className="db-card">
          <h2>প্রিভিউ</h2>
          <div className="db-preview">
            <div className="db-preview-head">
              {first ? <PlatformGlyph k={first.platform} size={32} /> : <Bee size={32} />}
              <div><b>{first?.name ?? "আপনার পেজ"}</b><small>{when === "now" ? "এইমাত্র" : bnDateTime(new Date(at).toISOString())}</small></div>
            </div>
            <div className="db-preview-img" style={image ? { backgroundImage: `url(${image.url})` } : undefined}>
              {!image && <Bee size={80} />}
            </div>
            <div className="db-preview-text">{text || "আপনার লেখা এখানে দেখা যাবে।"}</div>
          </div>
          {selected.length > 1 && <p className="db-note">একই পোস্ট {bnDigits(selected.length)}টা জায়গায় যাবে।</p>}
        </section>
      </div>

      <section className="db-card" style={{ marginTop: 16 }}>
        <h2>সব পোস্ট</h2>
        {sorted.length === 0 ? (
          <p className="db-empty">এখনো কোনো পোস্ট নেই।</p>
        ) : (
          <ul className="db-list">
            {sorted.map((p) => (
              <li className="db-post" key={p.id}>
                <div style={{ flex: 1 }}>
                  <p>{p.text}</p>
                  <div className="db-row">
                    <span className={p.status === "posted" ? "db-pill ok" : "db-pill wait"}>{p.status === "posted" ? "পোস্ট হয়েছে" : "নির্ধারিত"}</span>
                    {p.accountIds.map((id) => {
                      const a = accounts.find((x) => x.id === id);
                      return a ? <span key={id} className={`db-tag ${a.platform}`}>{platformShort[a.platform]}</span> : null;
                    })}
                    <time dateTime={p.scheduledAt}>{bnDateTime(p.scheduledAt)}</time>
                    {p.imageName && <small style={{ color: "var(--mut)" }}>· ছবিসহ</small>}
                  </div>
                </div>
                {p.status === "scheduled" && (
                  <button type="button" className="db-x" aria-label="এই পোস্ট বাতিল করুন" title="বাতিল"
                    onClick={() => setPosts((all) => all.filter((x) => x.id !== p.id))}>×</button>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
