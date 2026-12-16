import type { Metadata } from "next";
import { AuthForm } from "../AuthForm";

export const metadata: Metadata = { title: "লগ ইন · Dokanbee" };

export default function LoginPage() {
  return <AuthForm mode="login" />;
}
