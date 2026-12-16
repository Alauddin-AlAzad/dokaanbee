/**
 * Meta (Facebook Page + Instagram) settings, all from env vars.
 * When META_APP_ID / META_APP_SECRET are missing the app still works with demo accounts.
 */
export interface MetaConfig {
  appId: string;
  appSecret: string;
  graphVersion: string;
  verifyToken: string;
  redirectUri: string;
}

export const appUrl = () => (process.env.APP_URL || "http://localhost:3000").replace(/\/+$/, "");

export function metaConfig(): MetaConfig | null {
  const appId = process.env.META_APP_ID;
  const appSecret = process.env.META_APP_SECRET;
  if (!appId || !appSecret) return null;
  return {
    appId,
    appSecret,
    graphVersion: process.env.META_GRAPH_VERSION || "v27.0",
    verifyToken: process.env.META_WEBHOOK_VERIFY_TOKEN || "",
    redirectUri: process.env.META_REDIRECT_URI || `${appUrl()}/api/meta/callback`,
  };
}

export const isMetaConfigured = () => metaConfig() !== null;

/**
 * Permissions asked for when a shop connects its Facebook Page.
 * Most need Meta App Review before customers outside the app's own team can use them.
 */
export const META_SCOPES = [
  "pages_show_list",
  "pages_read_engagement",
  "pages_manage_posts",
  "pages_manage_metadata",
  "pages_messaging",
  "pages_read_user_content",
  "pages_manage_engagement",
  "business_management",
  "instagram_basic",
  "instagram_content_publish",
  "instagram_manage_messages",
  "instagram_manage_comments",
];
