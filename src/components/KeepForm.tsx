"use client";

import { createContext, startTransition, useContext, type FormHTMLAttributes, type Ref } from "react";
import { useFormStatus } from "react-dom";

const PendingCtx = createContext(false);

/**
 * A form for useActionState actions that keeps what the person typed when the
 * server answers with an error. (A plain <form action> clears every field after
 * each submit in React 19, so a typo in one field would wipe the whole form.)
 */
export function KeepForm({ action, pending, formRef, children, ...rest }: Omit<FormHTMLAttributes<HTMLFormElement>, "action" | "onSubmit"> & {
  action: (data: FormData) => void;
  pending: boolean;
  formRef?: Ref<HTMLFormElement>;
}) {
  return (
    <PendingCtx.Provider value={pending}>
      <form
        {...rest}
        ref={formRef}
        onSubmit={(e) => {
          e.preventDefault();
          if (pending) return;
          const data = new FormData(e.currentTarget);
          startTransition(() => action(data));
        }}
      >
        {children}
      </form>
    </PendingCtx.Provider>
  );
}

/** True while the surrounding KeepForm or form action is running. */
export function usePending() {
  const ctx = useContext(PendingCtx);
  const { pending } = useFormStatus();
  return ctx || pending;
}
