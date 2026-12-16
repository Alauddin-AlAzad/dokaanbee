/** Shared SVG symbols. Rendered once in the root layout, used with <use href="#bee" />. */
export function SvgSprite() {
  return (
    <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true">
      <defs>
        <symbol id="bee" viewBox="0 0 64 64">
          <ellipse cx="24" cy="18" rx="11" ry="14" fill="#fff" stroke="#1F2233" strokeWidth="3" transform="rotate(-25 24 18)" />
          <ellipse cx="40" cy="18" rx="11" ry="14" fill="#fff" stroke="#1F2233" strokeWidth="3" transform="rotate(25 40 18)" />
          <ellipse cx="32" cy="38" rx="20" ry="17" fill="#F5C400" stroke="#1F2233" strokeWidth="3" />
          <path d="M22 25.5c3 3 3 22 0 25M32 21.5c3.5 4 3.5 29 0 33M42 25.5c3 3 3 22 0 25" stroke="#1F2233" strokeWidth="5" fill="none" strokeLinecap="round" />
          <circle cx="14.5" cy="36" r="2.6" fill="#1F2233" />
        </symbol>
        <symbol id="ck" viewBox="0 0 24 24">
          <path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
        </symbol>
      </defs>
    </svg>
  );
}

export function Bee({ size = 36 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <use href="#bee" />
    </svg>
  );
}

export function Check({ size = 20, color }: { size?: number; color?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" style={{ flex: "none", color }} aria-hidden="true">
      <use href="#ck" />
    </svg>
  );
}
