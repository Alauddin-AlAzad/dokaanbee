import { metaConfig } from "./config";

export class MetaError extends Error {
  constructor(message: string, readonly code?: number) {
    super(message);
    this.name = "MetaError";
  }
}

type Params = Record<string, string | number | boolean | undefined>;

/** Call the Graph API. Throws MetaError with Meta's own message when the call fails. */
export async function graph<T = Record<string, unknown>>(
  path: string,
  { method = "GET", params = {}, token }: { method?: "GET" | "POST" | "DELETE"; params?: Params; token?: string } = {},
): Promise<T> {
  const cfg = metaConfig();
  if (!cfg) throw new MetaError("Meta app is not configured (META_APP_ID / META_APP_SECRET).");
  const url = new URL(`https://graph.facebook.com/${cfg.graphVersion}/${path.replace(/^\//, "")}`);
  const body = new URLSearchParams();
  const all: Params = { ...params, ...(token ? { access_token: token } : {}) };
  for (const [k, v] of Object.entries(all)) {
    if (v === undefined) continue;
    if (method === "GET") url.searchParams.set(k, String(v));
    else body.set(k, String(v));
  }
  const res = await fetch(url, {
    method,
    body: method === "GET" ? undefined : body,
    signal: AbortSignal.timeout(30_000),
  });
  const json = (await res.json().catch(() => ({}))) as { error?: { message?: string; code?: number } } & T;
  if (!res.ok || json.error) {
    throw new MetaError(json.error?.message || `Graph API error ${res.status}`, json.error?.code);
  }
  return json;
}
