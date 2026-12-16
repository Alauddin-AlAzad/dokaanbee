import type { CSSProperties } from "react";
import { taka } from "@/lib/bn";
import type { ThemeVars } from "@/lib/colors";
export interface PreviewProduct { id: string; name: string; price: number; color?: string; image?: string | null }

interface Props {
  vars: ThemeVars;
  shopName: string;
  subdomain: string;
  logoSrc?: string | null;
  products: PreviewProduct[];
  /** Address shown in the fake browser bar. Defaults to {subdomain}.dokanbee.com */
  address?: string;
  phone?: boolean;
  menu?: string;
  heroKicker?: string;
  heroTitle?: string;
}

/** A small mock of the shop website that Dokanbee will build. */
export function SitePreview({
  vars, shopName, subdomain, logoSrc, products, phone, address,
  menu = "শাড়ি · থ্রি-পিস · অফার", heroKicker = "ঈদ কালেকশন", heroTitle = "নতুন জামদানি এসেছে",
}: Props) {
  return (
    <div className={phone ? "sp phone" : "sp"} style={vars as CSSProperties}>
      <div className="sp-chrome">
        <i /><i /><i />
        <span>{address ?? (subdomain || "your-shop") + ".dokanbee.com"}</span>
      </div>
      <div className="sp-nav">
        {logoSrc ? <img src={logoSrc} alt="" /> : null}
        <b>{shopName || "আপনার দোকান"}</b>
        <span>{menu}</span>
        <span className="cart">ব্যাগ (২)</span>
      </div>
      <div className="sp-hero">
        <div>
          <small>{heroKicker}</small>
          <h3>{heroTitle}</h3>
          <span className="sp-btn">এখনই দেখুন</span>
        </div>
        <div className="sp-art" />
      </div>
      <div className="sp-grid">
        {products.slice(0, 6).map((p) => (
          <div className="sp-p" key={p.id}>
            <div style={p.image ? { background: `center / cover url(${p.image})` } : { background: p.color ?? "#ffe8a3" }} />
            {p.name}
            <b>{taka(p.price)}</b>
          </div>
        ))}
      </div>
    </div>
  );
}
