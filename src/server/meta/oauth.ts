import { META_SCOPES, metaConfig } from "./config";
import { graph, MetaError } from "./graph";

export function loginUrl(state: string): string {
  const cfg = metaConfig();
  if (!cfg) throw new MetaError("Meta app is not configured.");
  const u = new URL(`https://www.facebook.com/${cfg.graphVersion}/dialog/oauth`);
  u.searchParams.set("client_id", cfg.appId);
  u.searchParams.set("redirect_uri", cfg.redirectUri);
  u.searchParams.set("state", state);
  u.searchParams.set("response_type", "code");
  u.searchParams.set("scope", META_SCOPES.join(","));
  return u.toString();
}

/** Code -> short-lived user token -> long-lived user token (about 60 days). */
export async function exchangeCode(code: string): Promise<string> {
  const cfg = metaConfig();
  if (!cfg) throw new MetaError("Meta app is not configured.");
  const short = await graph<{ access_token: string }>("oauth/access_token", {
    params: { client_id: cfg.appId, client_secret: cfg.appSecret, redirect_uri: cfg.redirectUri, code },
  });
  const long = await graph<{ access_token: string }>("oauth/access_token", {
    params: {
      grant_type: "fb_exchange_token",
      client_id: cfg.appId,
      client_secret: cfg.appSecret,
      fb_exchange_token: short.access_token,
    },
  });
  return long.access_token;
}

export interface PageWithInstagram {
  id: string;
  name: string;
  /** Page token. Made from a long-lived user token, so it does not expire. */
  accessToken: string;
  instagram?: { id: string; username?: string; name?: string };
}

/** The Pages the person manages, each with its linked Instagram professional account, if any. */
export async function listPages(userToken: string): Promise<PageWithInstagram[]> {
  const res = await graph<{
    data: { id: string; name: string; access_token: string; instagram_business_account?: { id: string; username?: string; name?: string } }[];
  }>("me/accounts", {
    token: userToken,
    params: { fields: "id,name,access_token,instagram_business_account{id,username,name}", limit: 100 },
  });
  return res.data.map((p) => ({
    id: p.id,
    name: p.name,
    accessToken: p.access_token,
    instagram: p.instagram_business_account,
  }));
}

/** Ask Meta to send this Page's messages and comments to our webhook. */
export async function subscribePage(pageId: string, pageToken: string) {
  await graph(`${pageId}/subscribed_apps`, {
    method: "POST",
    token: pageToken,
    params: { subscribed_fields: "messages,feed" },
  });
}
