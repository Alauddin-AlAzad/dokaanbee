"use client";

import { useEffect, useState, type FormEvent } from "react";
import { PageHead } from "@/components/dashboard/Shell";
import { defaultSite, useDemoStore, type SiteSettings } from "@/components/dashboard/DemoStore";
import { SitePreview } from "@/components/SitePreview";
import { ThemePicker } from "@/components/ThemePicker";
import { taka } from "@/lib/bn";
import { themeVars } from "@/lib/colors";
import { getSession } from "@/lib/session";

const swatchColors = ["#f7c6d9", "#ffe8a3", "#cfe3d4", "#d9e4f7", "#f3d9c6", "#e6d9f5"];

/** Subdomains can only use a-z, 0-9 and hyphens. */
const cleanSub = (v: string) => v.toLowerCase().replace(/[^a-z0-9-]/g, "").replace(/^-+/, "").slice(0, 40);

export default function WebsitePage() {
  const { site, setSite, ready } = useDemoStore();
  const [phone, setPhone] = useState(false);
  const [pName, setPName] = useState("");
  const [pPrice, setPPrice] = useState("");
  const [pErr, setPErr] = useState("");

  useEffect(() => {
    if (ready && !site) setSite(defaultSite(getSession()?.shop ?? "আপনার দোকান"));
  }, [ready, site, setSite]);

  if (!site) return null;

  const patch = (p: Partial<SiteSettings>) => setSite((s) => (s ? { ...s, ...p } : s));

  const addProduct = (e: FormEvent) => {
    e.preventDefault();
    const price = Number(pPrice.replace(/[^0-9]/g, ""));
    if (!pName.trim()) return setPErr("প্রোডাক্টের নাম দিন।");
    if (!price) return setPErr("দাম টাকায় লিখুন, যেমন 1200।");
    patch({
      products: [
        ...site.products,
        { id: "pr" + Date.now(), name: pName.trim(), price, color: swatchColors[site.products.length % swatchColors.length] },
      ],
    });
    setPName("");
    setPPrice("");
    setPErr("");
  };

  return (
    <>
      <PageHead
        title="নিজের ওয়েবসাইট"
        sub="লোগো দিন বা থিম বাছুন, প্রোডাক্ট যোগ করুন। ডান পাশে সাথে সাথে দেখবেন।"
        action={
          <button className="btn sm" type="button" onClick={() => patch({ published: !site.published })}>
            {site.published ? "প্রকাশ বন্ধ করুন" : "প্রকাশ করুন (ডেমো)"}
          </button>
        }
      />
      {site.published && (
        <p className="db-ok" role="status" style={{ marginTop: -8, marginBottom: 16 }}>
          ডেমোতে প্রকাশ দেখানো হচ্ছে। আসল ওয়েবসাইট এখনো তৈরি হয় না।
        </p>
      )}

      <div className="db-build">
        <div className="db-grid">
          <section className="db-card">
            <h2>দোকানের তথ্য</h2>
            <div className="db-field">
              <label className="db-label" htmlFor="shopName">দোকানের নাম</label>
              <input id="shopName" className="db-input" value={site.shopName} onChange={(e) => patch({ shopName: e.target.value })} />
            </div>
            <div className="db-field">
              <label className="db-label" htmlFor="sub">ওয়েবসাইটের ঠিকানা</label>
              <div className="db-sub">
                <input id="sub" className="db-input" value={site.subdomain} inputMode="url" autoCapitalize="off" spellCheck={false}
                  onChange={(e) => patch({ subdomain: cleanSub(e.target.value) })} aria-describedby="subhelp" />
                <span>.dokanbee.com</span>
              </div>
              <p className="db-note" id="subhelp">শুধু ইংরেজি ছোট হাতের অক্ষর, সংখ্যা আর হাইফেন (-)।</p>
            </div>
            <div className="db-field" style={{ marginBottom: 0 }}>
              <label className="db-label" htmlFor="tagline">বড় লেখা (ব্যানার)</label>
              <input id="tagline" className="db-input" value={site.tagline} onChange={(e) => patch({ tagline: e.target.value })} />
            </div>
          </section>

          <section className="db-card">
            <h2>লোগো আর রঙ</h2>
            <p className="db-note" style={{ marginTop: -6, marginBottom: 14 }}>
              লোগো থেকে মূল রঙ বের করে পুরো সাইট সেই রঙে সাজানো হয়। লোগো এই ব্রাউজারেই থাকে।
            </p>
            <ThemePicker
              selected={site.themeKey}
              showSamples={false}
              uploadId="sitelogo"
              onChange={(c) => patch({ colors: c.colors, logoSrc: c.logoSrc, themeKey: c.key })}
            />
          </section>

          <section className="db-card">
            <h2>প্রোডাক্ট</h2>
            <ul className="db-list" style={{ marginBottom: 14 }}>
              {site.products.map((p) => (
                <li className="db-prod" key={p.id}>
                  <i style={{ background: p.color }} />
                  <span>{p.name}</span>
                  <b>{taka(p.price)}</b>
                  <button type="button" className="db-x" aria-label={`${p.name} সরান`}
                    onClick={() => patch({ products: site.products.filter((x) => x.id !== p.id) })}>×</button>
                </li>
              ))}
              {site.products.length === 0 && <li className="db-empty">এখনো কোনো প্রোডাক্ট নেই।</li>}
            </ul>
            <form className="db-row" onSubmit={addProduct} noValidate>
              <label className="visually-hidden" htmlFor="pname">প্রোডাক্টের নাম</label>
              <input id="pname" className="db-input" style={{ flex: "2 1 160px" }} placeholder="প্রোডাক্টের নাম" value={pName} onChange={(e) => setPName(e.target.value)} />
              <label className="visually-hidden" htmlFor="pprice">দাম (টাকা)</label>
              <input id="pprice" className="db-input" style={{ flex: "1 1 100px" }} placeholder="দাম (৳)" inputMode="numeric" value={pPrice} onChange={(e) => setPPrice(e.target.value)} />
              <button className="btn sm" type="submit">যোগ করুন</button>
            </form>
            {pErr && <p className="db-err" role="alert" style={{ margin: "8px 0 0" }}>{pErr}</p>}
          </section>
        </div>

        <div className="db-prevbox">
          <div className="viewtoggle" role="group" aria-label="কোন স্ক্রিনে দেখবেন">
            <button type="button" aria-pressed={!phone} onClick={() => setPhone(false)}>কম্পিউটারে</button>
            <button type="button" aria-pressed={phone} onClick={() => setPhone(true)}>মোবাইলে</button>
          </div>
          <SitePreview
            vars={themeVars(site.colors)}
            shopName={site.shopName}
            subdomain={site.subdomain}
            logoSrc={site.logoSrc}
            products={site.products}
            phone={phone}
            menu="সব প্রোডাক্ট · অফার · যোগাযোগ"
            heroKicker="নতুন"
            heroTitle={site.tagline || "আমাদের দোকানে স্বাগতম"}
          />
        </div>
      </div>
    </>
  );
}
