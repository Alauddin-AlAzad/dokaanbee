import { graph } from "./graph";

export interface PublishInput {
  text: string;
  /** Public https URL of the image. Instagram needs a JPEG. */
  imageUrl?: string;
}

/** Post to a Facebook Page. Returns the new post id. */
export async function publishToFacebook(pageId: string, pageToken: string, input: PublishInput): Promise<string> {
  if (input.imageUrl) {
    const r = await graph<{ id: string; post_id?: string }>(`${pageId}/photos`, {
      method: "POST",
      token: pageToken,
      params: { url: input.imageUrl, caption: input.text, published: true },
    });
    return r.post_id ?? r.id;
  }
  const r = await graph<{ id: string }>(`${pageId}/feed`, { method: "POST", token: pageToken, params: { message: input.text } });
  return r.id;
}

/** Post to an Instagram professional account: create a media container, wait until ready, publish it. */
export async function publishToInstagram(igUserId: string, pageToken: string, input: PublishInput): Promise<string> {
  if (!input.imageUrl) throw new Error("Instagram posts need an image.");
  const container = await graph<{ id: string }>(`${igUserId}/media`, {
    method: "POST",
    token: pageToken,
    params: { image_url: input.imageUrl, caption: input.text },
  });
  for (let i = 0; i < 10; i++) {
    const s = await graph<{ status_code?: string }>(container.id, { token: pageToken, params: { fields: "status_code" } });
    if (s.status_code === "FINISHED" || !s.status_code) break;
    if (s.status_code === "ERROR" || s.status_code === "EXPIRED") throw new Error(`Instagram could not process the image (${s.status_code}).`);
    await new Promise((r) => setTimeout(r, 3000));
  }
  const r = await graph<{ id: string }>(`${igUserId}/media_publish`, {
    method: "POST",
    token: pageToken,
    params: { creation_id: container.id },
  });
  return r.id;
}
