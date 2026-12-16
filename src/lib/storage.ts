"use client";

import { useCallback, useEffect, useState } from "react";

/**
 * State that is kept in localStorage, so the demo remembers posts, replies and
 * the website settings after a reload. Replace with API calls once the backend exists.
 */
export function useLocalState<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(initial);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(key);
      if (raw !== null) setValue(JSON.parse(raw) as T);
    } catch {
      // ignore broken or blocked storage, keep the initial value
    }
    setReady(true);
  }, [key]);

  const update = useCallback(
    (next: T | ((prev: T) => T)) => {
      setValue((prev) => {
        const v = typeof next === "function" ? (next as (p: T) => T)(prev) : next;
        try {
          window.localStorage.setItem(key, JSON.stringify(v));
        } catch {
          // storage full or blocked: the change still applies for this visit
        }
        return v;
      });
    },
    [key],
  );

  return [value, update, ready] as const;
}
