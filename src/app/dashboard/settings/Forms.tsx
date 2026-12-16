"use client";

import { KeepForm } from "@/components/KeepForm";
import { useActionState, useEffect, useRef } from "react";
import { FormMessage, Submit } from "@/components/dashboard/ui";
import { changePasswordAction, updateProfileAction } from "@/server/actions/settings";
import { initialState } from "@/server/actions/types";

export function ProfileForm({ name, phone, email }: { name: string; phone: string; email: string }) {
  const [state, action, pending] = useActionState(updateProfileAction, initialState);
  return (
    <KeepForm className="db-card" action={action} pending={pending}>
      <h2>আপনার তথ্য</h2>
      <div className="db-field">
        <label className="db-label" htmlFor="pfname">নাম</label>
        <input id="pfname" name="name" className="db-input" defaultValue={name} required maxLength={80} autoComplete="name" />
      </div>
      <div className="db-field">
        <label className="db-label" htmlFor="pfphone">মোবাইল নম্বর</label>
        <input id="pfphone" name="phone" type="tel" className="db-input" defaultValue={phone} maxLength={20} autoComplete="tel" />
      </div>
      <p className="db-note" style={{ marginTop: -8, marginBottom: 14 }}>ইমেইল: {email}</p>
      <FormMessage state={state} />
      <Submit>সেভ করুন</Submit>
    </KeepForm>
  );
}

export function PasswordForm() {
  const [state, action, pending] = useActionState(changePasswordAction, initialState);
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => { if (state.ok) ref.current?.reset(); }, [state]);
  return (
    <KeepForm className="db-card" action={action} pending={pending} formRef={ref}>
      <h2>পাসওয়ার্ড বদলান</h2>
      <div className="db-field">
        <label className="db-label" htmlFor="cur">এখনকার পাসওয়ার্ড</label>
        <input id="cur" name="current" type="password" className="db-input" required autoComplete="current-password" />
      </div>
      <div className="db-field">
        <label className="db-label" htmlFor="nxt">নতুন পাসওয়ার্ড (অন্তত ৮ অক্ষর)</label>
        <input id="nxt" name="next" type="password" className="db-input" required minLength={8} autoComplete="new-password" />
      </div>
      <FormMessage state={state} />
      <Submit>পাসওয়ার্ড বদলান</Submit>
    </KeepForm>
  );
}
