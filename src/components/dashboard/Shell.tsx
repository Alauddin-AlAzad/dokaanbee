"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { Logo } from "@/components/Logo";
import { clearSession, getSession, type DemoSession } from "@/lib/session";
import { bnDigits } from "@/lib/bn";
import { DemoStoreProvider, useDemoStore } from "./DemoStore";
import { Icon, type IconName } from "./Icons";

const nav: { href: string; label: string; icon: IconName }[] = [
  { href: "/dashboard", label: "হোম", icon: "home" },
  { href: "/dashboard/post", label: "পোস্ট", icon: "post" },
  { href: "/dashboard/inbox", label: "ইনবক্স", icon: "inbox" },
  { href: "/dashboard/website", label: "ওয়েবসাইট", icon: "web" },
];

export function DashboardShell({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [session, setSession] = useState<DemoSession | null>(null);
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    const s = getSession();
    if (!s) {
      router.replace("/login");
      return;
    }
    setSession(s);
    setChecked(true);
  }, [router]);

  if (!checked || !session) {
    return <div style={{ padding: 40, textAlign: "center", color: "var(--mut)" }}>লোড হচ্ছে…</div>;
  }

  const logout = () => {
    clearSession();
    router.push("/");
  };

  return (
    <DemoStoreProvider>
      <Frame session={session} onLogout={logout}>{children}</Frame>
    </DemoStoreProvider>
  );
}

function Frame({ session, onLogout, children }: { session: DemoSession; onLogout: () => void; children: ReactNode }) {
  const pathname = usePathname();
  const { conversations } = useDemoStore();
  const unread = conversations.filter((c) => c.unread).length;
  const isActive = (href: string) => (href === "/dashboard" ? pathname === href : pathname.startsWith(href));

  return (
    <div className="db">
      <aside className="db-side" aria-label="ড্যাশবোর্ড মেনু">
        <Logo href="/dashboard" label="Dokanbee ড্যাশবোর্ড" />
        <ul className="db-nav">
          {nav.map((n) => (
            <li key={n.href}>
              <Link href={n.href} aria-current={isActive(n.href) ? "page" : undefined}>
                <Icon name={n.icon} />
                {n.label}
                {n.icon === "inbox" && unread > 0 && (
                  <span className="db-count" aria-label={`${bnDigits(unread)}টা নতুন`}>{bnDigits(unread)}</span>
                )}
              </Link>
            </li>
          ))}
        </ul>
        <div className="db-side-foot">
          <div className="db-me">
            <span className="db-avatar" aria-hidden="true">{session.shop.slice(0, 1)}</span>
            <div>
              <b>{session.shop}</b>
              <small>{session.email}</small>
            </div>
          </div>
          <button className="db-linkbtn" type="button" onClick={onLogout}>লগ আউট</button>
        </div>
      </aside>

      <div>
        <header className="db-top">
          <Logo href="/dashboard" size={30} label="Dokanbee ড্যাশবোর্ড" />
          <span className="db-demo">ডেমো</span>
          <button className="db-linkbtn" type="button" onClick={onLogout}>লগ আউট</button>
        </header>
        <main className="db-main">{children}</main>
      </div>

      <nav className="db-bottom" aria-label="ড্যাশবোর্ড মেনু">
        {nav.map((n) => (
          <Link key={n.href} href={n.href} aria-current={isActive(n.href) ? "page" : undefined}>
            <Icon name={n.icon} />
            {n.label}
            {n.icon === "inbox" && unread > 0 && <span className="db-dot" aria-label="নতুন মেসেজ আছে" />}
          </Link>
        ))}
      </nav>
    </div>
  );
}

/** Page heading used by every dashboard section. */
export function PageHead({ title, sub, action }: { title: string; sub?: string; action?: ReactNode }) {
  return (
    <div className="db-head">
      <div>
        <h1>{title}</h1>
        {sub && <p>{sub}</p>}
      </div>
      {action}
    </div>
  );
}
