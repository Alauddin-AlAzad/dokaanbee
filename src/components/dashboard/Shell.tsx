"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { Logo } from "@/components/Logo";
import { bnDigits } from "@/lib/bn";
import { logoutAction } from "@/server/actions/auth";
import { Icon, type IconName } from "./Icons";

export interface NavItem {
  href: string;
  label: string;
  icon: IconName;
  /** Show on the phone's bottom bar (max 5). */
  bottom?: boolean;
  badge?: number;
}

interface Props {
  home: string;
  homeLabel: string;
  nav: NavItem[];
  title: string;
  subtitle: string;
  tag?: string;
  /** Link shown in the phone's top bar (for example Settings). */
  topLink?: { href: string; label: string };
  children: ReactNode;
}

/** Layout for both panels: sidebar on desktop, top bar + bottom bar on phones. */
export function PanelShell({ home, homeLabel, nav, title, subtitle, tag, topLink, children }: Props) {
  const pathname = usePathname();
  const isActive = (href: string) => (href === home ? pathname === href : pathname.startsWith(href));
  const bottom = nav.filter((n) => n.bottom);

  return (
    <div className="db">
      <aside className="db-side" aria-label="মেনু">
        <Logo href={home} label={homeLabel} />
        <ul className="db-nav">
          {nav.map((n) => (
            <li key={n.href}>
              <Link href={n.href} aria-current={isActive(n.href) ? "page" : undefined}>
                <Icon name={n.icon} />
                {n.label}
                {!!n.badge && <span className="db-count" aria-label={`${bnDigits(n.badge)}টা নতুন`}>{bnDigits(n.badge)}</span>}
              </Link>
            </li>
          ))}
        </ul>
        <div className="db-side-foot">
          <div className="db-me">
            <span className="db-avatar" aria-hidden="true">{title.slice(0, 1)}</span>
            <div>
              <b>{title}</b>
              <small>{subtitle}</small>
            </div>
          </div>
          <form action={logoutAction}>
            <button className="db-linkbtn" type="submit">লগ আউট</button>
          </form>
        </div>
      </aside>

      <div>
        <header className="db-top">
          <Logo href={home} size={30} label={homeLabel} />
          {tag && <span className="db-demo">{tag}</span>}
          {topLink && (
            <Link className="db-linkbtn" href={topLink.href} aria-current={isActive(topLink.href) ? "page" : undefined}>
              {topLink.label}
            </Link>
          )}
          <form action={logoutAction}>
            <button className="db-linkbtn" type="submit">লগ আউট</button>
          </form>
        </header>
        <main className="db-main">{children}</main>
      </div>

      <nav className="db-bottom" aria-label="মেনু" style={{ gridTemplateColumns: `repeat(${bottom.length}, 1fr)` }}>
        {bottom.map((n) => (
          <Link key={n.href} href={n.href} aria-current={isActive(n.href) ? "page" : undefined}>
            <Icon name={n.icon} />
            {n.label}
            {!!n.badge && <span className="db-dot" aria-label="নতুন আছে" />}
          </Link>
        ))}
      </nav>
    </div>
  );
}

/** Page heading used by every panel section. */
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
