/** Bengali labels for database values, shared by both panels. */
export const platformShort = { FACEBOOK: "FB", INSTAGRAM: "IG" } as const;
export const platformClass = { FACEBOOK: "fb", INSTAGRAM: "ig" } as const;
export const platformName = { FACEBOOK: "Facebook", INSTAGRAM: "Instagram" } as const;

export const postStatusLabel = {
  SCHEDULED: ["নির্ধারিত", "wait"],
  PUBLISHING: ["যাচ্ছে…", "wait"],
  PUBLISHED: ["পোস্ট হয়েছে", "ok"],
  PARTIAL: ["কিছু জায়গায় হয়নি", "bad"],
  FAILED: ["হয়নি", "bad"],
} as const;

export const orderStatusLabel = {
  NEW: "নতুন",
  CONFIRMED: "নিশ্চিত",
  SHIPPED: "পাঠানো হয়েছে",
  DELIVERED: "পৌঁছেছে",
  CANCELLED: "বাতিল",
} as const;

export const planLabel = { FREE: "শুরু (ফ্রি)", SHOP: "দোকান", BUSINESS: "বড় ব্যবসা" } as const;

const AV_COLORS = ["#f7c6d9", "#ffe8a3", "#cfe3d4", "#d9e4f7", "#f3d9c6", "#e6d9f5"];
export const avatarColor = (seed: string) => AV_COLORS[[...seed].reduce((a, c) => a + c.charCodeAt(0), 0) % AV_COLORS.length];
