/** Make a web address part from a name. Bengali names give "" (Latin letters only), so callers fall back to a random one. */
export function slugify(v: string): string {
  return v
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);
}

export const SLUG_RE = /^[a-z0-9](?:[a-z0-9-]{1,38}[a-z0-9])$/;

/** Addresses we keep for ourselves. */
export const RESERVED_SLUGS = new Set([
  "www", "app", "api", "admin", "dashboard", "login", "signup", "help", "support", "mail", "blog", "static", "media", "s", "dokanbee",
]);
