"use client";

import { KeepForm } from "@/components/KeepForm";
import Link from "next/link";
import { useActionState } from "react";
import { Logo } from "@/components/Logo";
import { loginAction, signupAction } from "@/server/actions/auth";
import { initialState } from "@/server/actions/types";

type Mode = "login" | "signup";

export function AuthForm({ mode }: { mode: Mode }) {
  const signup = mode === "signup";
  const [state, action, pending] = useActionState(signup ? signupAction : loginAction, initialState);

  return (
    <div className="au-card">
      <Logo />
      <h1>{signup ? "ফ্রি অ্যাকাউন্ট খুলুন" : "আবার স্বাগতম"}</h1>
      <p className="au-sub">{signup ? "কয়েক সেকেন্ডে শুরু করুন, কোনো কার্ড লাগবে না।" : "আপনার দোকানে ঢুকুন।"}</p>

      <KeepForm action={action} pending={pending}>
        {signup && (
          <>
            <div className="au-field">
              <label htmlFor="name">আপনার নাম</label>
              <input id="name" name="name" autoComplete="name" required maxLength={80} />
            </div>
            <div className="au-field">
              <label htmlFor="shop">দোকানের নাম</label>
              <input id="shop" name="shop" required maxLength={80} placeholder="যেমন: রুমার শাড়িঘর" />
            </div>
          </>
        )}
        <div className="au-field">
          <label htmlFor="email">ইমেইল</label>
          <input id="email" name="email" type="email" required autoComplete="email" />
        </div>
        {signup && (
          <div className="au-field">
            <label htmlFor="phone">মোবাইল নম্বর (ঐচ্ছিক)</label>
            <input id="phone" name="phone" type="tel" autoComplete="tel" inputMode="tel" maxLength={20} placeholder="01XXXXXXXXX" />
          </div>
        )}
        <div className="au-field">
          <label htmlFor="password">পাসওয়ার্ড</label>
          <input id="password" name="password" type="password" required minLength={signup ? 8 : 1}
            autoComplete={signup ? "new-password" : "current-password"} />
          {signup && <small style={{ color: "var(--mut)" }}>অন্তত ৮ অক্ষর।</small>}
        </div>
        {state.error && <p className="au-err" role="alert">{state.error}</p>}
        <button className="btn" type="submit" disabled={pending}>
          {pending ? "একটু অপেক্ষা করুন…" : signup ? "অ্যাকাউন্ট খুলুন" : "লগ ইন"}
        </button>
      </KeepForm>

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
