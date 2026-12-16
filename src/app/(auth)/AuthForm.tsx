"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Logo } from "@/components/Logo";
import { setSession } from "@/lib/session";

type Mode = "login" | "signup";

/**
 * Placeholder sign-up / log-in. It only saves a demo profile in this browser
 * (never the password) and opens the dashboard. Real accounts come later.
 */
export function AuthForm({ mode }: { mode: Mode }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const signup = mode === "signup";

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const email = String(fd.get("email") ?? "").trim();
    const password = String(fd.get("password") ?? "");
    const name = String(fd.get("name") ?? "").trim();
    const shop = String(fd.get("shop") ?? "").trim();

    if (!email) return setError("ইমেইল বা ফোন নম্বর দিন।");
    if (password.length < 6) return setError("পাসওয়ার্ড অন্তত ৬ অক্ষরের হতে হবে।");
    if (signup && !shop) return setError("দোকানের নাম দিন।");

    setSession({
      email,
      name: signup ? name || "দোকান মালিক" : "দোকান মালিক",
      shop: signup ? shop : "রুমার শাড়িঘর",
    });
    router.push("/dashboard");
  };

  return (
    <div className="au-card">
      <Logo />
      <h1>{signup ? "ফ্রি অ্যাকাউন্ট খুলুন" : "আবার স্বাগতম"}</h1>
      <p className="au-sub">{signup ? "কয়েক সেকেন্ডে শুরু করুন, কোনো কার্ড লাগবে না।" : "আপনার দোকানে ঢুকুন।"}</p>

      <form onSubmit={onSubmit} noValidate>
        {signup && (
          <>
            <div className="au-field">
              <label htmlFor="name">আপনার নাম</label>
              <input id="name" name="name" autoComplete="name" />
            </div>
            <div className="au-field">
              <label htmlFor="shop">দোকানের নাম</label>
              <input id="shop" name="shop" required placeholder="যেমন: রুমার শাড়িঘর" />
            </div>
          </>
        )}
        <div className="au-field">
          <label htmlFor="email">ইমেইল বা ফোন</label>
          <input id="email" name="email" required autoComplete="username" inputMode="email" />
        </div>
        <div className="au-field">
          <label htmlFor="password">পাসওয়ার্ড</label>
          <input id="password" name="password" type="password" required minLength={6}
            autoComplete={signup ? "new-password" : "current-password"} />
        </div>
        {error && <p className="au-err" role="alert">{error}</p>}
        <button className="btn" type="submit">{signup ? "অ্যাকাউন্ট খুলুন" : "লগ ইন"}</button>
      </form>

      <div className="au-or">অথবা</div>
      <button className="btn au-fb" type="button" disabled title="শীঘ্রই আসছে">
        Facebook দিয়ে চালিয়ে যান (শীঘ্রই)
      </button>

      <p className="au-demo">
        এটা ডেমো: এখনো কোনো সার্ভারে অ্যাকাউন্ট তৈরি হয় না, পাসওয়ার্ডও কোথাও রাখা হয় না। শুধু এই ব্রাউজারে ড্যাশবোর্ড খুলে দেখায়।
      </p>

      <p className="au-alt">
        {signup ? (
          <>আগেই অ্যাকাউন্ট আছে? <Link href="/login">লগ ইন করুন</Link></>
        ) : (
          <>নতুন? <Link href="/signup">ফ্রি অ্যাকাউন্ট খুলুন</Link></>
        )}
      </p>
    </div>
  );
}
