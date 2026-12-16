// Turn a logo (or a ready theme) into a website color theme.
// Everything runs in the browser: the logo is never uploaded anywhere.

export type Rgb = [number, number, number];

export interface ThemeColors {
  /** Main brand color, used for the shop's top bar. */
  primary: string;
  /** Accent color from the logo, or a darker shade of the primary. */
  accent: string;
}

export interface ThemeVars {
  "--sc": string;
  "--sk": string;
  "--sl": string;
  "--son": string;
}

export const hex = (c: number[]): string =>
  "#" + c.map((v) => Math.round(v).toString(16).padStart(2, "0")).join("");

export const rgb = (h: string): Rgb =>
  [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)) as Rgb;

/** Relative luminance, 0 (black) to 1 (white). */
export const luminance = (c: number[]): number => {
  const [r, g, b] = c.map((v) => {
    v /= 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

export const mix = (c: number[], w: number[], t: number): number[] =>
  c.map((v, i) => v + (w[i] - v) * t);

/** CSS variables for the shop preview, with readable text on the primary color. */
export function themeVars({ primary, accent }: ThemeColors): ThemeVars {
  const P = rgb(primary);
  const A = rgb(accent);
  const dark = luminance(A) < 0.3 ? accent : hex(mix(P, [20, 20, 30], luminance(P) < 0.25 ? 0.45 : 0.7));
  return {
    "--sc": primary,
    "--sk": dark,
    "--sl": hex(mix(P, [255, 255, 255], 0.82)),
    "--son": luminance(P) > 0.4 ? "#1F2233" : "#ffffff",
  };
}

/** Pick the two main colors of an image. Returns null when the image has no usable colors. */
export function colorsFromImage(img: HTMLImageElement): ThemeColors | null {
  const n = 64;
  const cv = document.createElement("canvas");
  cv.width = cv.height = n;
  const ctx = cv.getContext("2d", { willReadFrequently: true });
  if (!ctx) return null;
  ctx.drawImage(img, 0, 0, n, n);
  const d = ctx.getImageData(0, 0, n, n).data;
  const bins = new Map<number, { n: number; r: number; g: number; b: number; s: number }>();
  for (let i = 0; i < d.length; i += 4) {
    if (d[i + 3] < 128) continue; // transparent
    const r = d[i], g = d[i + 1], b = d[i + 2];
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
    if (mx > 235 && mn > 225) continue; // near-white background
    const k = ((r >> 4) << 8) | ((g >> 4) << 4) | (b >> 4);
    const o = bins.get(k) ?? { n: 0, r: 0, g: 0, b: 0, s: (mx - mn) / (mx || 1) };
    o.n++; o.r += r; o.g += g; o.b += b;
    bins.set(k, o);
  }
  const list = [...bins.values()]
    .map((o) => ({ c: [o.r / o.n, o.g / o.n, o.b / o.n], w: o.n * (0.35 + o.s) }))
    .sort((a, b) => b.w - a.w);
  if (!list.length) return null;
  const p = list[0].c;
  const far = list.find((o) => Math.hypot(...o.c.map((v, i) => v - p[i])) > 90);
  return { primary: hex(p), accent: hex(far ? far.c : mix(p, [20, 20, 30], 0.7)) };
}

/** Load an image URL and read its colors. */
export function colorsFromUrl(src: string): Promise<ThemeColors | null> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      try {
        resolve(colorsFromImage(img));
      } catch {
        resolve(null);
      }
    };
    img.onerror = () => reject(new Error("image-load-failed"));
    img.src = src;
  });
}
