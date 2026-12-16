"use client";

import { KeepForm } from "@/components/KeepForm";
import Link from "next/link";
import { useActionState, useEffect, useRef, useState } from "react";
import { Icon } from "@/components/dashboard/Icons";
import { FormMessage, Submit } from "@/components/dashboard/ui";
import { PlatformGlyph } from "@/components/PlatformGlyph";
import { Bee } from "@/components/Sprite";
import { bnDateTime, bnDigits } from "@/lib/bn";
import { platformClass } from "@/lib/labels";
import { demoCaptionIdeas } from "@/lib/mock-data";
import { createPostAction } from "@/server/actions/posts";
import { initialState } from "@/server/actions/types";

const IG_CAPTION_LIMIT = 2200;

const toLocalInput = (d: Date) => new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
const tomorrow8pm = () => {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  d.setHours(20, 0, 0, 0);
  return toLocalInput(d);
};

interface Account { id: string; platform: "FACEBOOK" | "INSTAGRAM"; name: string; isDemo: boolean }

export function Composer({ accounts }: { accounts: Account[] }) {
  const [state, action, pending] = useActionState(createPostAction, initialState);
  const formRef = useRef<HTMLFormElement>(null);
  const [selected, setSelected] = useState<string[]>(accounts.map((a) => a.id));
  const [text, setText] = useState("");
  const [ideas, setIdeas] = useState(false);
  const [image, setImage] = useState<string | null>(null);
  const [when, setWhen] = useState<"now" | "later">("later");
  const [at, setAt] = useState(tomorrow8pm);

  // Clear the form after a successful post.
  useEffect(() => {
    if (!state.ok) return;
    setText("");
    setImage(null);
    setIdeas(false);
    formRef.current?.reset();
  }, [state]);
  useEffect(() => () => { if (image) URL.revokeObjectURL(image); }, [image]);
  const removeImage = () => {
    setImage(null);
    const input = formRef.current?.querySelector<HTMLInputElement>("input[name=image]");
    if (input) input.value = "";
  };

  const igSelected = selected.some((id) => accounts.find((a) => a.id === id)?.platform === "INSTAGRAM");
  const first = accounts.find((a) => a.id === selected[0]);
  const atIso = (() => { const d = new Date(at); return Number.isNaN(d.getTime()) ? "" : d.toISOString(); })();

  if (accounts.length === 0) {
    return (
      <section className="db-card">
        <h2>আগে একটা পেজ যুক্ত করুন</h2>
        <p className="db-empty">পোস্ট করার জন্য অন্তত একটা Facebook Page বা Instagram অ্যাকাউন্ট লাগবে।</p>
        <Link className="btn sm" href="/dashboard/settings#accounts">পেজ যুক্ত করুন</Link>
      </section>
    );
  }

  return (
    <div className="db-two">
      <KeepForm className="db-card" action={action} pending={pending} formRef={formRef}>
        <div className="db-field">
          <span className="db-label" id="where">কোথায় যাবে</span>
          <div className="db-row" role="group" aria-labelledby="where">
            {accounts.map((a) => (
              <label className="db-chk" key={a.id}>
                <input type="checkbox" name="accounts" value={a.id} checked={selected.includes(a.id)}
                  onChange={() => setSelected((s) => (s.includes(a.id) ? s.filter((x) => x !== a.id) : [...s, a.id]))} />
                <PlatformGlyph k={platformClass[a.platform]} size={18} />
                {a.name}
              </label>
            ))}
          </div>
        </div>

        <div className="db-field">
          <div className="db-row db-space" style={{ marginBottom: 8 }}>
            <label className="db-label" htmlFor="text" style={{ margin: 0 }}>লিখুন</label>
            <small style={{ color: igSelected && text.length > IG_CAPTION_LIMIT ? "var(--bad)" : "var(--mut)" }}>{bnDigits(text.length)} অক্ষর</small>
          </div>
          <textarea id="text" name="text" className="db-textarea" value={text} onChange={(e) => setText(e.target.value)}
            placeholder="যেমন: নতুন জামদানি এসেছে! ঢাকায় ডেলিভারি ফ্রি।" required />
          <div className="db-row" style={{ marginTop: 10 }}>
            <button type="button" className="db-ai" onClick={() => setIdeas((v) => !v)} aria-expanded={ideas}>
              <Icon name="spark" size={16} /> ক্যাপশনের আইডিয়া
            </button>
            <label className="db-ai up" style={{ position: "relative" }}>
              <Icon name="image" size={16} /> {image ? "ছবি বদলান" : "ছবি দিন"}
              <input type="file" name="image" accept="image/jpeg,image/png,image/webp" onChange={(e) => {
                const f = e.target.files?.[0];
                setImage(f ? URL.createObjectURL(f) : null);
              }} />
            </label>
            {image && <button type="button" className="db-linkbtn" onClick={removeImage}>ছবি সরান</button>}
          </div>
          {igSelected && <p className="db-note">Instagram-এ JPG ছবি লাগবে।</p>}
          {ideas && (
            <div className="db-ideas">
              <small style={{ color: "var(--mut)" }}>নমুনা আইডিয়া (AI পরে যুক্ত হবে)। পছন্দেরটায় চাপ দিন:</small>
              {demoCaptionIdeas.map((c) => (
                <button type="button" className="db-idea" key={c} onClick={() => { setText(c); setIdeas(false); }}>{c}</button>
              ))}
            </div>
          )}
        </div>

        <div className="db-field">
          <span className="db-label" id="when">কখন</span>
          <div className="db-row" role="radiogroup" aria-labelledby="when">
            <label className="db-chk"><input type="radio" name="when" value="now" checked={when === "now"} onChange={() => setWhen("now")} />এখনই</label>
            <label className="db-chk"><input type="radio" name="when" value="later" checked={when === "later"} onChange={() => setWhen("later")} />সময় ঠিক করুন</label>
            {when === "later" && (
              <input type="datetime-local" className="db-input" style={{ width: "auto" }} value={at}
                min={toLocalInput(new Date())} onChange={(e) => setAt(e.target.value)} aria-label="পোস্টের সময়" />
            )}
          </div>
          <input type="hidden" name="scheduledAt" value={atIso} />
        </div>

        <FormMessage state={state} />
        <Submit pendingText={when === "now" ? "পোস্ট হচ্ছে…" : "সেভ হচ্ছে…"}>
          {when === "now" ? "সব জায়গায় পোস্ট করুন" : "পোস্ট নির্ধারণ করুন"}
        </Submit>
      </KeepForm>

      <section className="db-card">
        <h2>প্রিভিউ</h2>
        <div className="db-preview">
          <div className="db-preview-head">
            {first ? <PlatformGlyph k={platformClass[first.platform]} size={32} /> : <Bee size={32} />}
            <div><b>{first?.name ?? "আপনার পেজ"}</b><small>{when === "now" ? "এইমাত্র" : atIso && bnDateTime(atIso)}</small></div>
          </div>
          <div className="db-preview-img" style={image ? { backgroundImage: `url(${image})` } : undefined}>
            {!image && <Bee size={80} />}
          </div>
          <div className="db-preview-text">{text || "আপনার লেখা এখানে দেখা যাবে।"}</div>
        </div>
        {selected.length > 1 && <p className="db-note">একই পোস্ট {bnDigits(selected.length)}টা জায়গায় যাবে।</p>}
        {accounts.some((a) => a.isDemo && selected.includes(a.id)) && (
          <p className="db-note">ডেমো পেজে পোস্ট আসলে কোথাও যায় না।</p>
        )}
      </section>
    </div>
  );
}
