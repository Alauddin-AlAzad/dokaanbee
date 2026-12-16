"use client";

import { KeepForm } from "@/components/KeepForm";
import Link from "next/link";
import { useActionState, useState } from "react";
import { FormMessage, Submit } from "@/components/dashboard/ui";
import { SitePreview, type PreviewProduct } from "@/components/SitePreview";
import { ThemePicker } from "@/components/ThemePicker";
import { themeVars } from "@/lib/colors";
import { saveShopAction, saveThemeAction } from "@/server/actions/shop";
import { initialState } from "@/server/actions/types";

interface ShopData {
  name: string; slug: string; tagline: string; about: string; phone: string;
  primaryColor: string; accentColor: string; themeKey: string; logo: string | null;
}

/** Web addresses can only use a-z, 0-9 and hyphens. */
const cleanSlug = (v: string) => v.toLowerCase().replace(/[^a-z0-9-]/g, "").slice(0, 40);

export function WebsiteEditor({ shop, products, host }: { shop: ShopData; products: PreviewProduct[]; host: string }) {
  const [info, infoAction, infoPending] = useActionState(saveShopAction, initialState);
  const [theme, themeAction, themePending] = useActionState(saveThemeAction, initialState);
  const [name, setName] = useState(shop.name);
  const [slug, setSlug] = useState(shop.slug);
  const [tagline, setTagline] = useState(shop.tagline);
  const [colors, setColors] = useState({ primary: shop.primaryColor, accent: shop.accentColor });
  const [logo, setLogo] = useState<string | null>(shop.logo);
  const [themeKey, setThemeKey] = useState(shop.themeKey);
  const [phone, setPhone] = useState(false);

  return (
    <div className="db-build">
      <div className="db-grid">
        <KeepForm className="db-card" action={infoAction} pending={infoPending}>
          <h2>দোকানের তথ্য</h2>
          <div className="db-field">
            <label className="db-label" htmlFor="shopName">দোকানের নাম</label>
            <input id="shopName" name="name" className="db-input" value={name} onChange={(e) => setName(e.target.value)} required maxLength={80} />
          </div>
          <div className="db-field">
            <label className="db-label" htmlFor="slug">ওয়েবসাইটের ঠিকানা</label>
            <div className="db-sub">
              <span>{host}/s/</span>
              <input id="slug" name="slug" className="db-input" value={slug} inputMode="url" autoCapitalize="off" spellCheck={false}
                onChange={(e) => setSlug(cleanSlug(e.target.value))} aria-describedby="slughelp" required />
            </div>
            <p className="db-note" id="slughelp">শুধু ইংরেজি ছোট হাতের অক্ষর, সংখ্যা আর হাইফেন (-)। ঠিকানা বদলালে আগের লিংক আর কাজ করবে না।</p>
          </div>
          <div className="db-field">
            <label className="db-label" htmlFor="tagline">বড় লেখা (ব্যানার)</label>
            <input id="tagline" name="tagline" className="db-input" value={tagline} onChange={(e) => setTagline(e.target.value)} maxLength={120} />
          </div>
          <div className="db-field">
            <label className="db-label" htmlFor="about">দোকান সম্পর্কে</label>
            <textarea id="about" name="about" className="db-textarea" style={{ minHeight: 90 }} defaultValue={shop.about} maxLength={1000}
              placeholder="যেমন: ঢাকার মিরপুর থেকে হাতে বোনা শাড়ি। সারা দেশে ক্যাশ অন ডেলিভারি।" />
          </div>
          <div className="db-field">
            <label className="db-label" htmlFor="shopPhone">অর্ডারের জন্য ফোন নম্বর</label>
            <input id="shopPhone" name="phone" type="tel" className="db-input" defaultValue={shop.phone} maxLength={20} placeholder="01XXXXXXXXX" />
          </div>
          <FormMessage state={info} />
          <Submit>তথ্য সেভ করুন</Submit>
        </KeepForm>

        <KeepForm className="db-card" action={themeAction} pending={themePending}>
          <h2>লোগো আর রঙ</h2>
          <p className="db-note" style={{ marginTop: -6, marginBottom: 14 }}>লোগো থেকে মূল রঙ বের করে পুরো সাইট সেই রঙে সাজানো হয়।</p>
          <ThemePicker
            selected={themeKey}
            showSamples={false}
            uploadId="sitelogo"
            onChange={(c) => { setColors(c.colors); setLogo(c.logoSrc); setThemeKey(c.key); }}
          />
          <input type="hidden" name="primary" value={colors.primary} />
          <input type="hidden" name="accent" value={colors.accent} />
          <input type="hidden" name="themeKey" value={themeKey} />
          <input type="hidden" name="logo" value={logo ?? ""} />
          <div style={{ marginTop: 14 }}>
            <FormMessage state={theme} />
            <Submit>রঙ আর লোগো সেভ করুন</Submit>
          </div>
        </KeepForm>

        <section className="db-card">
          <h2>প্রোডাক্ট</h2>
          <p className="db-empty">প্রোডাক্ট যোগ করা, ছবি দেওয়া আর স্টক ঠিক করা হয় প্রোডাক্ট পাতায়।</p>
          <Link className="btn sm" href="/dashboard/products">প্রোডাক্ট পাতায় যান</Link>
        </section>
      </div>

      <div className="db-prevbox">
        <div className="viewtoggle" role="group" aria-label="কোন স্ক্রিনে দেখবেন">
          <button type="button" aria-pressed={!phone} onClick={() => setPhone(false)}>কম্পিউটারে</button>
          <button type="button" aria-pressed={phone} onClick={() => setPhone(true)}>মোবাইলে</button>
        </div>
        <SitePreview
          vars={themeVars(colors)}
          shopName={name}
          subdomain={slug}
          address={`${host}/s/${slug}`}
          logoSrc={logo}
          products={products}
          phone={phone}
          menu="সব প্রোডাক্ট · যোগাযোগ"
          heroKicker="নতুন"
          heroTitle={tagline || "আমাদের দোকানে স্বাগতম"}
        />
      </div>
    </div>
  );
}
