"use client";

import { KeepForm } from "@/components/KeepForm";
import { useActionState, useEffect, useRef, useState } from "react";
import { Icon } from "@/components/dashboard/Icons";
import { FormMessage, Submit } from "@/components/dashboard/ui";
import { demoReplyIdea } from "@/lib/mock-data";
import { replyAction } from "@/server/actions/inbox";
import { initialState } from "@/server/actions/types";

export function ReplyBox({ conversationId, lastCustomerText, isDemo, isComment }: {
  conversationId: string; lastCustomerText: string; isDemo: boolean; isComment: boolean;
}) {
  const [state, action, pending] = useActionState(replyAction, initialState);
  const [draft, setDraft] = useState("");
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => { if (state.ok) setDraft(""); }, [state]);

  return (
    <KeepForm className="db-compose" action={action} pending={pending} formRef={formRef}>
      <input type="hidden" name="conversationId" value={conversationId} />
      <label className="visually-hidden" htmlFor="reply">উত্তর লিখুন</label>
      <textarea id="reply" name="text" className="db-textarea" value={draft} onChange={(e) => setDraft(e.target.value)}
        placeholder={isComment ? "কমেন্টের উত্তর লিখুন…" : "উত্তর লিখুন…"} maxLength={2000}
        onKeyDown={(e) => { if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) { e.preventDefault(); formRef.current?.requestSubmit(); } }} />
      <div className="db-row db-space">
        <button type="button" className="db-ai" onClick={() => setDraft(demoReplyIdea(lastCustomerText))}>
          <Icon name="spark" size={16} /> উত্তর সাজিয়ে দাও (নমুনা)
        </button>
        <Submit className="btn sm" pendingText="পাঠানো হচ্ছে…">পাঠান</Submit>
      </div>
      <FormMessage state={state} />
      <small style={{ color: "var(--mut)" }}>
        {isDemo ? "ডেমো পেজ: উত্তর আসলে কাউকে যায় না।" : isComment ? "উত্তরটা কমেন্টের নিচে সবাই দেখবে।" : "পাঠানোর আগে দেখে নিন, উত্তর গ্রাহকের কাছে যাবে।"}
      </small>
    </KeepForm>
  );
}
