import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { randomToken } from "@/server/crypto";
import { requireOwner } from "@/server/guards";
import { isMetaConfigured } from "@/server/meta/config";
import { loginUrl } from "@/server/meta/oauth";

export const dynamic = "force-dynamic";

/** Start "Connect Facebook Page and Instagram". */
export async function GET() {
  await requireOwner();
  if (!isMetaConfigured()) redirect("/dashboard/settings?meta=not-configured");
  const state = randomToken(24);
  (await cookies()).set("db_meta_state", state, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/api/meta",
    maxAge: 600,
  });
  redirect(loginUrl(state));
}
