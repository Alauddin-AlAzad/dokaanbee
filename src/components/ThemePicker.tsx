"use client";

import { useState, type ChangeEvent } from "react";
import { colorsFromUrl, type ThemeColors } from "@/lib/colors";
import { readyThemes, sampleLogos, svgDataUrl } from "@/lib/mock-data";

export interface ThemeChoice {
  colors: ThemeColors;
  /** Small data URL of the logo, or null for a ready theme. */
  logoSrc: string | null;
  /** Shop name that goes with a sample logo, if any. */
  sampleName?: string;
  /** Which button is selected: "theme-0", "sample-1" or "upload". */
  key: string;
}

interface Props {
  selected: string;
  onChange: (choice: ThemeChoice) => void;
  showSamples?: boolean;
  uploadId?: string;
}

/** Shrink an uploaded logo to a small PNG data URL so it can be kept in the browser. */
function fileToSmallDataUrl(file: File, max = 160): Promise<string> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, max / Math.max(img.width, img.height));
      const cv = document.createElement("canvas");
      cv.width = Math.max(1, Math.round(img.width * scale));
      cv.height = Math.max(1, Math.round(img.height * scale));
      const ctx = cv.getContext("2d");
      if (!ctx) return reject(new Error("no-canvas"));
      ctx.drawImage(img, 0, 0, cv.width, cv.height);
      URL.revokeObjectURL(url);
      resolve(cv.toDataURL("image/png"));
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("image-load-failed"));
    };
    img.src = url;
  });
}

/**
 * Logo upload + sample logos + ready themes.
 * The logo stays in the browser: colors are read with a canvas, nothing is uploaded.
 */
export function ThemePicker({ selected, onChange, showSamples = true, uploadId = "logofile" }: Props) {
  const [note, setNote] = useState<string>("");
  const [swatches, setSwatches] = useState<string[]>([]);

  const applyLogo = async (src: string, key: string, fallback: ThemeColors | null, sampleName?: string) => {
    let colors: ThemeColors | null = null;
    try {
      colors = await colorsFromUrl(src);
    } catch {
      setNote("ছবিটা খোলা গেল না, PNG বা JPG দিয়ে দেখুন।");
      setSwatches([]);
      return;
    }
    colors = colors ?? fallback;
    if (!colors) {
      setNote("এই ছবি থেকে রঙ পড়া গেল না, অন্য একটা লোগো দিয়ে দেখুন।");
      setSwatches([]);
      return;
    }
    setNote("লোগো থেকে পাওয়া রঙ:");
    setSwatches([colors.primary, colors.accent]);
    onChange({ colors, logoSrc: src, sampleName, key });
  };

  const onFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    e.target.value = "";
    if (!f) return;
    try {
      const small = await fileToSmallDataUrl(f);
      await applyLogo(small, "upload", null);
    } catch {
      setNote("ছবিটা খোলা গেল না, PNG বা JPG দিয়ে দেখুন।");
      setSwatches([]);
    }
  };

  return (
    <div>
      <div className="lrow">
        <label className="btn up" htmlFor={uploadId}>
          লোগো বাছুন
          <input type="file" id={uploadId} accept="image/*" onChange={onFile} />
        </label>
        {showSamples &&
          sampleLogos.map((s, i) => (
            <button
              key={s.name}
              className="sl"
              type="button"
              aria-pressed={selected === `sample-${i}`}
              onClick={() => applyLogo(svgDataUrl(s.svg), `sample-${i}`, { primary: s.primary, accent: s.accent }, s.name)}
            >
              <img alt="" src={svgDataUrl(s.svg)} />
              {s.name}
            </button>
          ))}
      </div>
      <div className="sw" aria-live="polite">
        {note}
        {swatches.map((h) => (
          <i key={h} style={{ background: h }} title={h} />
        ))}
      </div>

      <p className="lbl2" style={{ fontWeight: 700, margin: "14px 0 10px" }}>অথবা রেডি থিম বাছুন</p>
      <div className="themes" role="group" aria-label="ওয়েবসাইটের থিম">
        {readyThemes.map((t, i) => (
          <button
            key={t.name}
            className="th"
            type="button"
            aria-pressed={selected === `theme-${i}`}
            onClick={() => {
              setNote("");
              setSwatches([]);
              onChange({ colors: { primary: t.primary, accent: t.accent }, logoSrc: null, key: `theme-${i}` });
            }}
          >
            <i style={{ background: t.primary }} />
            {t.name}
          </button>
        ))}
      </div>
    </div>
  );
}
