import { db } from "./db";
import { appUrl } from "./meta/config";

export const MAX_UPLOAD = 5 * 1024 * 1024;

/** Detect the image type from the file's first bytes. The browser's own type is not trusted. */
export function sniffImage(buf: Buffer): string | null {
  if (buf.length > 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return "image/jpeg";
  if (buf.length > 8 && buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "image/png";
  if (buf.length > 12 && buf.toString("ascii", 0, 4) === "RIFF" && buf.toString("ascii", 8, 12) === "WEBP") return "image/webp";
  if (buf.length > 6 && (buf.toString("ascii", 0, 6) === "GIF87a" || buf.toString("ascii", 0, 6) === "GIF89a")) return "image/gif";
  return null;
}

export class UploadError extends Error {}

async function save(shopId: string, buf: Buffer) {
  if (buf.length === 0) throw new UploadError("ফাইলটা খালি।");
  if (buf.length > MAX_UPLOAD) throw new UploadError("ছবি ৫ MB-এর বেশি হতে পারবে না।");
  const mime = sniffImage(buf);
  if (!mime) throw new UploadError("শুধু JPG, PNG, WebP বা GIF ছবি দেওয়া যাবে।");
  return db.mediaFile.create({ data: { shopId, mime, size: buf.length, data: new Uint8Array(buf) }, select: { id: true, mime: true } });
}

/** Save an uploaded File from a form. Returns null when no file was chosen. */
export async function saveUpload(shopId: string, file: FormDataEntryValue | null) {
  if (!file || typeof file === "string" || file.size === 0) return null;
  return save(shopId, Buffer.from(await file.arrayBuffer()));
}

/** Save a data: URL (the logo picker makes one in the browser). */
export async function saveDataUrl(shopId: string, dataUrl: string) {
  const m = /^data:image\/[a-z+.-]+;base64,([A-Za-z0-9+/=]+)$/.exec(dataUrl);
  if (!m) throw new UploadError("লোগোটা পড়া গেল না।");
  return save(shopId, Buffer.from(m[1], "base64"));
}

export const mediaPath = (id: string | null | undefined) => (id ? `/media/${id}` : null);
/** Absolute URL, needed when Meta fetches the image to publish it. */
export const mediaUrl = (id: string) => `${appUrl()}/media/${id}`;
