"use client";

import { useState, type ReactNode } from "react";
import { themeVars } from "@/lib/colors";
import { demoProducts, readyThemes } from "@/lib/mock-data";
import { SitePreview } from "../SitePreview";
import { ThemePicker, type ThemeChoice } from "../ThemePicker";

const first = readyThemes[0];

/** Landing page demo: logo or ready theme recolors a sample shop site. */
export function WebsiteDemo({ intro }: { intro: ReactNode }) {
  const [choice, setChoice] = useState<ThemeChoice>({
    colors: { primary: first.primary, accent: first.accent },
    logoSrc: null,
    key: "theme-0",
  });
  const [phone, setPhone] = useState(false);

  const shopName = choice.key === "upload" ? "আপনার দোকান" : choice.sampleName ?? "রুমার শাড়িঘর";

  return (
    <div className="wrap wsplit">
      <div>
        {intro}
        <div className="logobox">
          <h3>নিজের লোগো দিন, রঙ নিজে থেকেই মিলবে</h3>
          <p>লোগো থেকে মূল রঙগুলো বের করে পুরো ওয়েবসাইট সেই রঙে সাজিয়ে দেয় Dokanbee। লোগো আপনার ব্রাউজারেই থাকে, কোথাও আপলোড হয় না।</p>
          <ThemePicker selected={choice.key} onChange={setChoice} />
        </div>
      </div>
      <div className="frame">
        <div className="viewtoggle" role="group" aria-label="কোন স্ক্রিনে দেখবেন">
          <button type="button" aria-pressed={!phone} onClick={() => setPhone(false)}>কম্পিউটারে</button>
          <button type="button" aria-pressed={phone} onClick={() => setPhone(true)}>মোবাইলে</button>
        </div>
        <SitePreview
          vars={themeVars(choice.colors)}
          shopName={shopName}
          subdomain="rumas-sharee"
          logoSrc={choice.logoSrc}
          products={demoProducts}
          phone={phone}
        />
      </div>
    </div>
  );
}
