"use client";

/**
 * Demo sign-in only. Nothing is sent to a server and no password is stored.
 * This will be replaced by real accounts (email/phone + password, then Facebook login).
 */
export interface DemoSession {
  name: string;
  shop: string;
  email: string;
}

const KEY = "dokanbee.session";

export function getSession(): DemoSession | null {
  try {
    const raw = window.localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as DemoSession) : null;
  } catch {
    return null;
  }
}

export function setSession(s: DemoSession) {
  window.localStorage.setItem(KEY, JSON.stringify(s));
}

export function clearSession() {
  window.localStorage.removeItem(KEY);
}
