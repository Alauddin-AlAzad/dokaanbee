import type { SocialAccount } from "@/generated/prisma/client";
import { decryptSecret } from "./crypto";

/** The Page token for a connected (non-demo) account. */
export function pageToken(account: Pick<SocialAccount, "tokenEnc" | "name">): string {
  if (!account.tokenEnc) throw new Error(`${account.name}: সংযোগ নেই, আবার কানেক্ট করুন।`);
  return decryptSecret(account.tokenEnc);
}
