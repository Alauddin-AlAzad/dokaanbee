// Sample data for the demo. All names, messages and prices are made up.
// The real data will come from the Facebook Page and Instagram APIs.

export type Platform = "fb" | "ig";

export interface SocialAccount {
  id: string;
  platform: Platform;
  name: string;
  handle: string;
  connected: boolean;
}

export interface Post {
  id: string;
  text: string;
  accountIds: string[];
  /** ISO time. Empty string means "post now". */
  scheduledAt: string;
  status: "scheduled" | "posted";
  createdAt: string;
  imageName?: string;
}

export type ConversationKind = "message" | "comment";

export interface ChatMessage {
  id: string;
  from: "customer" | "shop";
  text: string;
  at: string;
}

export interface Conversation {
  id: string;
  platform: Platform;
  kind: ConversationKind;
  customer: string;
  initial: string;
  color: string;
  unread: boolean;
  messages: ChatMessage[];
}

export interface Product {
  id: string;
  name: string;
  price: number;
  color: string;
}

export interface ReadyTheme {
  name: string;
  primary: string;
  accent: string;
}

export const platformLabel: Record<Platform, string> = { fb: "Facebook", ig: "Instagram" };
export const platformShort: Record<Platform, string> = { fb: "FB", ig: "IG" };

export const demoAccounts: SocialAccount[] = [
  { id: "fb-1", platform: "fb", name: "রুমার শাড়িঘর", handle: "Facebook Page", connected: true },
  { id: "ig-1", platform: "ig", name: "rumas.sharee", handle: "Instagram", connected: true },
  { id: "fb-2", platform: "fb", name: "দোকানের নোটিস", handle: "Facebook Page", connected: false },
];

const iso = (daysFromNow: number, hour: number) => {
  const d = new Date();
  d.setDate(d.getDate() + daysFromNow);
  d.setHours(hour, 0, 0, 0);
  return d.toISOString();
};

export const demoPosts = (): Post[] => [
  {
    id: "p1",
    text: "নতুন জামদানি এসেছে! ঈদের আগে অর্ডার করলে ঢাকার ভেতর ডেলিভারি ফ্রি। ইনবক্সে \"দাম\" লিখুন 🌸",
    accountIds: ["fb-1", "ig-1"],
    scheduledAt: iso(2, 20),
    status: "scheduled",
    createdAt: iso(0, 10),
  },
  {
    id: "p2",
    text: "সুতি শাড়ির নতুন কালেকশন, দাম মাত্র ১,২০০ টাকা থেকে।",
    accountIds: ["fb-1"],
    scheduledAt: iso(-1, 18),
    status: "posted",
    createdAt: iso(-1, 12),
  },
];

export const demoConversations = (): Conversation[] => [
  {
    id: "c1", platform: "fb", kind: "message", customer: "সাদিয়া", initial: "স", color: "#FFD23F", unread: true,
    messages: [{ id: "m1", from: "customer", text: "লাল শাড়িটার দাম কত?", at: iso(0, 9) }],
  },
  {
    id: "c2", platform: "ig", kind: "message", customer: "তানভীর", initial: "ত", color: "#F4A6C8", unread: true,
    messages: [{ id: "m2", from: "customer", text: "ক্যাশ অন ডেলিভারি আছে?", at: iso(0, 8) }],
  },
  {
    id: "c3", platform: "fb", kind: "comment", customer: "নাদিয়া", initial: "ন", color: "#D9B3F5", unread: false,
    messages: [
      { id: "m3", from: "customer", text: "সাইজ চার্ট দিবেন প্লিজ", at: iso(-1, 21) },
      { id: "m4", from: "shop", text: "জি আপু, ইনবক্সে পাঠিয়ে দিয়েছি।", at: iso(-1, 22) },
    ],
  },
  {
    id: "c4", platform: "ig", kind: "comment", customer: "রাফি", initial: "র", color: "#BFE3C9", unread: false,
    messages: [{ id: "m5", from: "customer", text: "চট্টগ্রামে ডেলিভারি কত দিনে?", at: iso(-2, 15) }],
  },
];

/** Canned suggestions until the AI service is connected. */
export const demoCaptionIdeas = [
  "ঈদের সাজে নতুন জামদানি 🌸 সীমিত স্টক, আজই ইনবক্স করুন!",
  "হাতে বোনা জামদানি, ঢাকায় ফ্রি ডেলিভারি। দাম জানতে কমেন্টে \"দাম\" লিখুন।",
];

export function demoReplyIdea(lastCustomerText: string): string {
  if (/দাম|price/i.test(lastCustomerText)) return "আপু, এটা ২,৪৫০ টাকা। ঢাকায় ডেলিভারি ফ্রি। অর্ডার নিশ্চিত করবো?";
  if (/ক্যাশ|cod|ডেলিভারি/i.test(lastCustomerText)) return "জি, সারা দেশে ক্যাশ অন ডেলিভারি আছে। ঢাকায় ১-২ দিন, বাইরে ৩-৫ দিন লাগে।";
  if (/সাইজ/i.test(lastCustomerText)) return "সাইজ চার্ট ইনবক্সে পাঠাচ্ছি, কোন সাইজ লাগবে জানাবেন।";
  return "ধন্যবাদ! একটু বিস্তারিত বলবেন, কোন প্রোডাক্টটা নিয়ে জানতে চান?";
}

export const readyThemes: ReadyTheme[] = [
  { name: "মৌচাক", primary: "#F5C400", accent: "#1F2233" },
  { name: "রাতের নীল", primary: "#1F2233", accent: "#F5C400" },
  { name: "গোলাপি", primary: "#E46C9B", accent: "#6B2440" },
  { name: "সবুজ পাতা", primary: "#2E8B57", accent: "#F2B33D" },
];

export interface SampleLogo {
  name: string;
  primary: string;
  accent: string;
  svg: string;
}

export const sampleLogos: SampleLogo[] = [
  {
    name: "মিতালী বেকারি", primary: "#D9467A", accent: "#6B3B1F",
    svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="#fff"/><path d="M14 34h36l-5 20H19z" fill="#6B3B1F"/><path d="M12 34c0-12 9-20 20-20s20 8 20 20z" fill="#D9467A"/><circle cx="32" cy="12" r="5" fill="#D9467A"/></svg>',
  },
  {
    name: "সবুজ কৃষি", primary: "#2F8F4E", accent: "#F2A33A",
    svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="#fff"/><circle cx="44" cy="18" r="10" fill="#F2A33A"/><path d="M12 54C12 30 28 18 52 18 52 42 38 54 12 54z" fill="#2F8F4E"/><path d="M14 52L40 28" stroke="#fff" stroke-width="3"/></svg>',
  },
];

export const svgDataUrl = (svg: string) => "data:image/svg+xml," + encodeURIComponent(svg);

export const demoProducts: Product[] = [
  { id: "pr1", name: "জামদানি", price: 2450, color: "#f7c6d9" },
  { id: "pr2", name: "সুতি শাড়ি", price: 1200, color: "#ffe8a3" },
  { id: "pr3", name: "থ্রি-পিস", price: 1850, color: "#cfe3d4" },
];
