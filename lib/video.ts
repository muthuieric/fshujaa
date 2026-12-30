import Mux from "@mux/mux-node";
import { db } from "@/lib/db";

let client: Mux | undefined;

export const mux = () =>
  (client ??= new Mux({ tokenId: process.env.MUX_TOKEN_ID, tokenSecret: process.env.MUX_TOKEN_SECRET }));

/** Removes a lesson's video from Mux and the database. */
export async function deleteVideo(sectionId: string) {
  const video = await db.muxData.findUnique({ where: { sectionId } });
  if (!video) return;

  await mux().video.assets.delete(video.assetId).catch((err) => {
    // Already gone from Mux is fine
    if (err?.status !== 404) throw err;
  });
  await db.muxData.delete({ where: { id: video.id } });
}
