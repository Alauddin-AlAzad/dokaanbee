"use client";

import { usePending } from "@/components/KeepForm";
import type { ReactNode } from "react";
import type { ActionState } from "@/server/actions/types";

/** Submit button that shows it is working while the server action runs. */
export function Submit({ children, className = "btn", pendingText = "একটু অপেক্ষা…", ...rest }: {
  children: ReactNode; className?: string; pendingText?: string; "aria-label"?: string; title?: string; name?: string; value?: string;
}) {
  const pending = usePending();
  return (
    <button className={className} type="submit" disabled={pending} {...rest}>
      {pending ? pendingText : children}
    </button>
  );
}

export function FormMessage({ state }: { state: ActionState }) {
  if (state.error) return <p className="db-err" role="alert">{state.error}</p>;
  if (state.ok) return <p className="db-ok" role="status">{state.ok}</p>;
  return null;
}
