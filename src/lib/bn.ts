const BN_DIGITS = "০১২৩৪৫৬৭৮৯";

/** Write Western digits as Bengali digits: 2450 -> ২৪৫০ */
export const bnDigits = (v: string | number): string =>
  String(v).replace(/[0-9]/g, (d) => BN_DIGITS[Number(d)]);

/** Format a taka amount with grouping: 2450 -> ৳ ২,৪৫০ */
export const taka = (n: number): string => "৳ " + bnDigits(n.toLocaleString("en-IN"));

/** Short Bengali date and time, for example "১৮ ডিসে, ৮:০০ PM". */
export function bnDateTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const s = d.toLocaleString("en-GB", {
    day: "numeric", month: "short", hour: "numeric", minute: "2-digit", hour12: true,
  });
  return bnDigits(s);
}
