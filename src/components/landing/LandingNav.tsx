"use client";

import Link from "next/link";
import { useState } from "react";
import { Logo } from "../Logo";

const links = [
  ["#features", "ফিচার"],
  ["#website", "ওয়েবসাইট"],
  ["#how", "কিভাবে কাজ করে"],
  ["#plans", "প্ল্যান"],
  ["#faq", "প্রশ্নোত্তর"],
] as const;

export function LandingNav() {
  const [open, setOpen] = useState(false);
  return (
    <header>
      <nav aria-label="মূল মেনু" className={open ? "open" : undefined}>
        <Logo href="#top" />
        <ul className="links">
          {links.map(([href, label]) => (
            <li key={href}>
              <a href={href}>{label}</a>
            </li>
          ))}
        </ul>
        <div className="navbtn">
          <Link className="btn ghost" href="/login">লগ ইন</Link>
          <Link className="btn" href="/signup">ফ্রি শুরু করুন</Link>
          <button
            className="burger"
            type="button"
            aria-label={open ? "মেনু বন্ধ করুন" : "মেনু খুলুন"}
            aria-expanded={open}
            aria-controls="menu"
            onClick={() => setOpen((o) => !o)}
          >
            <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </button>
        </div>
        <ul className="menu" id="menu">
          {links.map(([href, label]) => (
            <li key={href}>
              <a href={href} onClick={() => setOpen(false)}>{label}</a>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
