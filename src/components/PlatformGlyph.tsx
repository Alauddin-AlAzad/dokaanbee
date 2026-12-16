// Simple self-drawn platform marks for the hero tiles. Static strings we wrote ourselves.
export const glyphs = {
  fb: '<circle cx="12" cy="12" r="10" fill="#1877F2"/><path d="M13.2 20v-6.2h2.1l.3-2.4h-2.4V9.9c0-.7.2-1.2 1.2-1.2h1.3V6.6c-.6-.1-1.3-.1-1.9-.1-1.9 0-3.1 1.1-3.1 3.2v1.7H8.6v2.4h2.1V20z" fill="#fff"/>',
  ig: '<defs><linearGradient id="igg" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#F9A33A"/><stop offset=".5" stop-color="#E1306C"/><stop offset="1" stop-color="#7B3FE4"/></linearGradient></defs><rect x="3" y="3" width="18" height="18" rx="5.5" fill="none" stroke="url(#igg)" stroke-width="2.2"/><circle cx="12" cy="12" r="4" fill="none" stroke="url(#igg)" stroke-width="2.2"/><circle cx="17.2" cy="6.8" r="1.2" fill="#E1306C"/>',
  tt: '<path d="M14 3v11.2a3.4 3.4 0 1 1-3.4-3.4" fill="none" stroke="#25F4EE" stroke-width="2.6" transform="translate(-.8 .6)"/><path d="M14 3v11.2a3.4 3.4 0 1 1-3.4-3.4" fill="none" stroke="#FE2C55" stroke-width="2.6" transform="translate(.8 -.4)"/><path d="M14 3v11.2a3.4 3.4 0 1 1-3.4-3.4M14 3c.4 2.6 2.2 4.2 4.8 4.3" fill="none" stroke="#111" stroke-width="2.6" stroke-linecap="round"/>',
  yt: '<rect x="2.5" y="6" width="19" height="13" rx="4" fill="#FF0000"/><path d="M10 9.5v6l5-3z" fill="#fff"/>',
  wa: '<path d="M12 3a9 9 0 0 0-7.8 13.5L3 21l4.6-1.2A9 9 0 1 0 12 3z" fill="#25D366"/><path d="M9 7.8c.3 0 .5.1.6.4l.8 1.9c.1.3 0 .5-.2.7l-.5.6c.6 1.2 1.6 2.2 2.8 2.8l.6-.5c.2-.2.5-.2.7-.1l1.9.8c.3.1.4.4.4.7-.2 1.1-1.2 1.8-2.3 1.7-3-.4-6-3.3-6.4-6.4-.1-1.1.6-2.1 1.6-2.4z" fill="#fff"/>',
  ms: '<path d="M12 3C7 3 3 6.7 3 11.4c0 2.6 1.3 4.9 3.3 6.4V21l3-1.6c.9.2 1.8.4 2.7.4 5 0 9-3.7 9-8.4S17 3 12 3z" fill="#A033FF"/><path d="M6.5 14l4-4.2 2.1 2.1 3.9-2.1-4 4.2-2.1-2.1z" fill="#fff"/>',
  x: '<path d="M4 4h4.6l11.4 16h-4.6zM19.5 4L4.5 20" stroke="#111" stroke-width="1.8" fill="none"/>',
  li: '<rect x="3" y="3" width="18" height="18" rx="3" fill="#0A66C2"/><path d="M7 10v7M7 7v.1M11 17v-7M11 13c0-2 1-3 2.5-3S16 11 16 13v4" stroke="#fff" stroke-width="2" stroke-linecap="round" fill="none"/>',
  pi: '<circle cx="12" cy="12" r="10" fill="#E60023"/><path d="M11.5 8c2.5 0 3.6 1.6 3.6 3.4 0 2-1.2 3.6-2.9 3.6-.7 0-1.3-.4-1.5-.9l-1.2 4.6M10.3 13.4c-.4-.6-.5-1.2-.3-2" stroke="#fff" stroke-width="1.6" fill="none" stroke-linecap="round"/>',
  sh: '<path d="M4 9l2-4h12l2 4" fill="#F5C400" stroke="#1F2233" stroke-width="1.6" stroke-linejoin="round"/><rect x="5" y="9" width="14" height="11" rx="1.5" fill="#fff" stroke="#1F2233" stroke-width="1.6"/><path d="M10 20v-5h4v5" stroke="#1F2233" stroke-width="1.6" fill="none"/>',
  gm: '<circle cx="12" cy="10" r="6" fill="#34A853"/><path d="M12 22l-5-7h10z" fill="#34A853"/><circle cx="12" cy="10" r="2.4" fill="#fff"/>',
} as const;

export type GlyphKey = keyof typeof glyphs;

export function PlatformGlyph({ k, size }: { k: GlyphKey; size?: number }) {
  return <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true" dangerouslySetInnerHTML={{ __html: glyphs[k] }} />;
}
