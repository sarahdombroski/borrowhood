"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { isUserPhotoForUser } from "@/lib/item-photos";
import { ActionResult, toActionError, ValidationError } from "@/lib/errors";
import { z } from "zod";

export async function saveProfileImage(publicId: unknown): Promise<ActionResult> {
  try {
    const user = await requireUser();
    const parsedPublicId = z.string().min(1).parse(publicId);
    if (!isUserPhotoForUser(parsedPublicId, user.id)) {
      throw new ValidationError({ imagePublicId: ["Upload the image from your account."] }, "Invalid profile image");
    }

    await prisma.user.update({
      where: { id: user.id },
      data: { imagePublicId: parsedPublicId },
    });
    revalidatePath("/settings");
    return { ok: true, data: undefined };
  } catch (error) {
    return toActionError(error);
  }
}
