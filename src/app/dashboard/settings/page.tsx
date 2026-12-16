import { PageHead } from "@/components/dashboard/Shell";
import { Submit } from "@/components/dashboard/ui";
import { PlatformGlyph } from "@/components/PlatformGlyph";
import { bnDigits } from "@/lib/bn";
import { planLabel, platformClass } from "@/lib/labels";
import { addDemoAccountsAction, disconnectAccountAction } from "@/server/actions/accounts";
import { db } from "@/server/db";
import { requireOwner } from "@/server/guards";
import { isMetaConfigured } from "@/server/meta/config";
import { PLAN_LIMITS } from "@/server/plans";
import { PasswordForm, ProfileForm } from "./Forms";

const metaNotes: Record<string, [string, "ok" | "err"]> = {
  ok: ["পেজ যুক্ত হয়েছে।", "ok"],
  partial: ["পেজ যুক্ত হয়েছে, কিন্তু মেসেজ আসার সেটআপ পুরো হয়নি। পরে আবার যুক্ত করে দেখুন।", "err"],
  cancelled: ["যুক্ত করা বাতিল হয়েছে।", "err"],
  "bad-state": ["লিংকটা পুরোনো হয়ে গেছে, আবার চেষ্টা করুন।", "err"],
  error: ["Facebook থেকে উত্তর পাওয়া যায়নি। একটু পরে আবার চেষ্টা করুন।", "err"],
  "not-configured": ["Facebook সংযোগ এখনো চালু হয়নি (Meta অ্যাপের চাবি বসানো হয়নি)। আপাতত ডেমো পেজ দিয়ে দেখতে পারেন।", "err"],
};

export default async function SettingsPage({ searchParams }: { searchParams: Promise<{ meta?: string }> }) {
  const { user, shop } = await requireOwner();
  const { meta } = await searchParams;
  const accounts = await db.socialAccount.findMany({ where: { shopId: shop.id, connected: true }, orderBy: { createdAt: "asc" } });
  const limits = PLAN_LIMITS[shop.plan];
  const metaReady = isMetaConfigured();
  const note = meta ? metaNotes[meta] : undefined;

  return (
    <>
      <PageHead title="সেটিংস" sub="অ্যাকাউন্ট, পাসওয়ার্ড আর যুক্ত পেজ।" />
      <div className="db-two">
        <div className="db-grid">
          <section className="db-card" id="accounts">
            <h2>যুক্ত পেজ ও অ্যাকাউন্ট</h2>
            {note && <p className={note[1] === "ok" ? "db-ok" : "db-err"} role="status">{note[0]}</p>}
            {accounts.length === 0 ? (
              <p className="db-empty">এখনো কোনো পেজ যুক্ত হয়নি।</p>
            ) : (
              <ul className="db-list" style={{ marginBottom: 14 }}>
                {accounts.map((a) => (
                  <li className="db-acc" key={a.id}>
                    <PlatformGlyph k={platformClass[a.platform]} size={30} />
                    <div><b>{a.name}</b><small>{a.isDemo ? "ডেমো, আসলে কোথাও যায় না" : a.username ? "@" + a.username : "Facebook Page"}</small></div>
                    <form action={disconnectAccountAction}>
                      <input type="hidden" name="id" value={a.id} />
                      <Submit className="db-linkbtn" pendingText="…">সরান</Submit>
                    </form>
                  </li>
                ))}
              </ul>
            )}
            <div className="db-row">
              {metaReady ? (
                <a className="btn sm" href="/api/meta/connect">Facebook Page আর Instagram যুক্ত করুন</a>
              ) : (
                <button className="btn sm" type="button" disabled>Facebook যুক্ত করা শীঘ্রই</button>
              )}
              {!accounts.some((a) => a.isDemo) && (
                <form action={addDemoAccountsAction}><Submit className="btn sm ghost">ডেমো পেজ যোগ করুন</Submit></form>
              )}
            </div>
            <p className="db-note">
              Instagram যুক্ত করতে সেটা Business বা Creator অ্যাকাউন্ট হতে হবে আর একটা Facebook Page-এর সাথে লিংক থাকতে হবে।
              এই প্ল্যানে সর্বোচ্চ {bnDigits(limits.accounts)}টা অ্যাকাউন্ট।
            </p>
          </section>

          <ProfileForm name={user.name} phone={user.phone ?? ""} email={user.email} />
        </div>

        <div className="db-grid">
          <section className="db-card">
            <h2>প্ল্যান</h2>
            <p style={{ margin: 0 }}><b>{planLabel[shop.plan]}</b></p>
            <p className="db-note">
              মাসে {bnDigits(limits.postsPerMonth)}টা পোস্ট, {bnDigits(limits.accounts)}টা অ্যাকাউন্ট, {bnDigits(limits.products)}টা প্রোডাক্ট।
              প্ল্যান বদলাতে Dokanbee-র সাথে যোগাযোগ করুন।
            </p>
          </section>
          <PasswordForm />
        </div>
      </div>
    </>
  );
}
