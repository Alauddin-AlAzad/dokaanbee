import type { CSSProperties } from "react";
import Link from "next/link";
import { themeVars } from "@/lib/colors";
import { loadStore } from "./store";
import "./store.css";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { shop } = await loadStore((await params).slug);
  return { title: shop.name, description: shop.tagline || shop.about.slice(0, 150) };
}

export default async function StoreLayout({ children, params }: { children: React.ReactNode; params: Promise<{ slug: string }> }) {
  const { shop, preview } = await loadStore((await params).slug);
  const vars = themeVars({ primary: shop.primaryColor, accent: shop.accentColor }) as unknown as CSSProperties;

  return (
    <div className="st" style={vars}>
      {preview && (
        <p className="st-preview">শুধু আপনি দেখছেন: ওয়েবসাইট এখনো প্রকাশ হয়নি। <Link href="/dashboard/website">ড্যাশবোর্ডে ফিরুন</Link></p>
      )}
      <header className="st-nav">
        <Link href={`/s/${shop.slug}`} className="st-brand">
          {shop.logoId && <img src={`/media/${shop.logoId}`} alt="" />}
          <span>{shop.name}</span>
        </Link>
        {shop.phone && <a className="st-call" href={`tel:${shop.phone}`}>কল করুন</a>}
      </header>
      <main>{children}</main>
      <footer className="st-foot">
        <span>© {shop.name}</span>
        <a href="/" className="st-made">Dokanbee দিয়ে তৈরি</a>
      </footer>
    </div>
  );
}
