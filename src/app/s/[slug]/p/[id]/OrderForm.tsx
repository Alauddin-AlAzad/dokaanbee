"use client";

import { useActionState, useState } from "react";
import { KeepForm, usePending } from "@/components/KeepForm";
import { taka } from "@/lib/bn";
import { placeOrderAction } from "@/server/actions/orders";
import { initialState } from "@/server/actions/types";

function SubmitBtn() {
  const pending = usePending();
  return <button className="st-btn" type="submit" disabled={pending}>{pending ? "পাঠানো হচ্ছে…" : "অর্ডার করুন"}</button>;
}

/** Cash-on-delivery order form for one product. */
export function OrderForm({ productId, price }: { productId: string; price: number }) {
  const [state, action, pending] = useActionState(placeOrderAction, initialState);
  const [qty, setQty] = useState("1");
  const n = Math.min(50, Math.max(1, Number(qty) || 1));

  if (state.ok) return <p className="st-ok" role="status">{state.ok}</p>;

  return (
    <KeepForm action={action} pending={pending} className="st-form">
      <h2>অর্ডার করুন (ক্যাশ অন ডেলিভারি)</h2>
      <input type="hidden" name="productId" value={productId} />
      <label>
        কয়টা
        <input name="qty" type="number" min={1} max={50} value={qty} onChange={(e) => setQty(e.target.value.replace(/[^0-9]/g, "").slice(0, 2))} required />
      </label>
      <label>
        আপনার নাম
        <input name="customerName" required maxLength={80} autoComplete="name" />
      </label>
      <label>
        মোবাইল নম্বর
        <input name="phone" type="tel" required inputMode="tel" maxLength={14} placeholder="01XXXXXXXXX" autoComplete="tel" />
      </label>
      <label>
        পুরো ঠিকানা
        <textarea name="address" required maxLength={400} rows={3} autoComplete="street-address" />
      </label>
      <label>
        নোট (ঐচ্ছিক)
        <input name="note" maxLength={400} />
      </label>
      <p className="st-total">মোট: <b>{taka(price * n)}</b> (ডেলিভারি চার্জ দোকান জানাবে)</p>
      {state.error && <p className="st-err" role="alert">{state.error}</p>}
      <SubmitBtn />
    </KeepForm>
  );
}
