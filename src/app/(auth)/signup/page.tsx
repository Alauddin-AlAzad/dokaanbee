import type { Metadata } from "next";
import { AuthForm } from "../AuthForm";

export const metadata: Metadata = { title: "ফ্রি অ্যাকাউন্ট খুলুন · Dokanbee" };

export default function SignupPage() {
  return <AuthForm mode="signup" />;
}
