import { v2 as cloudinary } from "cloudinary";
import { z } from "zod";
import { itemPhotoFolder, userPhotoFolder } from "@/lib/item-photos";
import { getCurrentUser } from "@/lib/session";

const signingRequest = z.object({
  paramsToSign: z.strictObject({
    timestamp: z.union([z.number().int(), z.string().regex(/^\d+$/)]),
    source: z.literal("uw"),
    folder: z.string(),
    overwrite: z.union([z.literal(false), z.literal("false")]).optional(),
  }),
});

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return new Response("Unauthorized", { status: 401 });
  }

  const parsed = signingRequest.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return Response.json({ error: "Invalid upload parameters" }, { status: 400 });
  }

  const { paramsToSign } = parsed.data;
  const allowedFolders = [itemPhotoFolder(user.id), userPhotoFolder(user.id)];
  if (!allowedFolders.includes(paramsToSign.folder) || Math.abs(Date.now() / 1000 - Number(paramsToSign.timestamp)) > 300) {
    return Response.json({ error: "Invalid upload folder or timestamp" }, { status: 400 });
  }

  const secret = cloudinary.config().api_secret;
  if (!secret) {
    return Response.json({ error: "Photo uploads are unavailable" }, { status: 503 });
  }
  const signature = cloudinary.utils.api_sign_request({ ...paramsToSign, folder: paramsToSign.folder }, secret);
  return Response.json({ signature });
}
