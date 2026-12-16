"use client";

import { KeepForm } from "@/components/KeepForm";
import { useActionState, useEffect, useRef } from "react";
import { FormMessage, Submit } from "@/components/dashboard/ui";
import { addProductAction } from "@/server/actions/shop";
import { initialState } from "@/server/actions/types";

export function AddProduct() {
  const [state, action, pending] = useActionState(addProductAction, initialState);
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => { if (state.ok) ref.current?.reset(); }, [state]);

  return (
    <KeepForm className="db-card" action={action} pending={pending} formRef={ref}>
      <h2>নতুন প্রোডাক্ট</h2>
      <div className="db-field">
        <label className="db-label" htmlFor="pname">নাম</label>
        <input id="pname" name="name" className="db-input" required maxLength={120} placeholder="যেমন: লাল জামদানি" />
      </div>
      <div className="db-field">
        <label className="db-label" htmlFor="pprice">দাম (টাকা)</label>
        <input id="pprice" name="price" className="db-input" required inputMode="numeric" placeholder="যেমন 2450" />
      </div>
      <div className="db-field">
        <label className="db-label" htmlFor="pdesc">বিবরণ (ঐচ্ছিক)</label>
        <textarea id="pdesc" name="description" className="db-textarea" style={{ minHeight: 90 }} maxLength={2000} />
      </div>
      <div className="db-field">
        <label className="db-label" htmlFor="pimg">ছবি (ঐচ্ছিক, ৫ MB পর্যন্ত)</label>
        <input id="pimg" name="image" type="file" accept="image/jpeg,image/png,image/webp" className="db-input" />
      </div>
      <FormMessage state={state} />
      <Submit pendingText="যোগ হচ্ছে…">যোগ করুন</Submit>
    </KeepForm>
  );
}
