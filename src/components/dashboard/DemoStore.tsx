"use client";

import { createContext, useContext, type ReactNode } from "react";
import { useLocalState } from "@/lib/storage";
import {
  demoAccounts, demoConversations, demoPosts, demoProducts, readyThemes,
  type Conversation, type Post, type Product, type SocialAccount,
} from "@/lib/mock-data";
import type { ThemeColors } from "@/lib/colors";

export interface SiteSettings {
  shopName: string;
  subdomain: string;
  tagline: string;
  colors: ThemeColors;
  logoSrc: string | null;
  themeKey: string;
  products: Product[];
  published: boolean;
}

export const defaultSite = (shopName: string): SiteSettings => ({
  shopName,
  subdomain: "rumas-sharee",
  tagline: "নতুন জামদানি এসেছে",
  colors: { primary: readyThemes[0].primary, accent: readyThemes[0].accent },
  logoSrc: null,
  themeKey: "theme-0",
  products: demoProducts,
  published: false,
});

type Setter<T> = (next: T | ((prev: T) => T)) => void;

interface Store {
  ready: boolean;
  accounts: SocialAccount[];
  posts: Post[];
  setPosts: Setter<Post[]>;
  conversations: Conversation[];
  setConversations: Setter<Conversation[]>;
  site: SiteSettings | null;
  setSite: Setter<SiteSettings | null>;
  resetDemo: () => void;
}

const Ctx = createContext<Store | null>(null);

/**
 * All dashboard data for the demo, kept in this browser.
 * Later each piece moves to the API: posts, inbox, accounts and site settings.
 */
export function DemoStoreProvider({ children }: { children: ReactNode }) {
  const [posts, setPosts, r1] = useLocalState<Post[]>("dokanbee.posts", demoPosts());
  const [conversations, setConversations, r2] = useLocalState<Conversation[]>("dokanbee.inbox", demoConversations());
  const [site, setSite, r3] = useLocalState<SiteSettings | null>("dokanbee.site", null);

  const resetDemo = () => {
    setPosts(demoPosts());
    setConversations(demoConversations());
    setSite(null);
  };

  return (
    <Ctx.Provider
      value={{
        ready: r1 && r2 && r3,
        accounts: demoAccounts,
        posts, setPosts,
        conversations, setConversations,
        site, setSite,
        resetDemo,
      }}
    >
      {children}
    </Ctx.Provider>
  );
}

export function useDemoStore(): Store {
  const v = useContext(Ctx);
  if (!v) throw new Error("useDemoStore must be used inside DemoStoreProvider");
  return v;
}
