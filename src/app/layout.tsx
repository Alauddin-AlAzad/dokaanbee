import type { Metadata, Viewport } from "next";
import { Noto_Sans_Bengali, Open_Sans } from "next/font/google";
import { SvgSprite } from "@/components/Sprite";
import "./globals.css";
import "./builder.css";

const openSans = Open_Sans({
  subsets: ["latin"],
  weight: ["400", "600", "700", "800"],
  variable: "--font-open-sans",
  display: "swap",
});

const bengali = Noto_Sans_Bengali({
  subsets: ["bengali"],
  weight: ["400", "600", "700", "800"],
  variable: "--font-bengali",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Dokanbee: এক ক্লিকে সব পেজে পোস্ট, এক জায়গায় সব মেসেজ",
  description:
    "ছোট ব্যবসার জন্য Dokanbee: Facebook আর Instagram-এ একসাথে পোস্ট, সব মেসেজ এক ইনবক্সে, আর কোড ছাড়াই নিজের অনলাইন দোকান।",
  icons: { icon: "/icon.svg" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#F5C400",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="bn" className={`${openSans.variable} ${bengali.variable}`}>
      <body>
        <SvgSprite />
        {children}
      </body>
    </html>
  );
}
