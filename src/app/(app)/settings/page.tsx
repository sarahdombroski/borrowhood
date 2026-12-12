import { requireUser } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { v2 as cloudinary } from "cloudinary";
import { CldImage } from "next-cloudinary";
import { userPhotoFolder } from "@/lib/item-photos";
import ProfileImageUploader from "./ProfileImageUploader";

export default async function Settings() {
  const user = await requireUser();
  const profile = await prisma.user.findUniqueOrThrow({
    where: { id: user.id },
    select: { imagePublicId: true },
  });
  const cloudName = cloudinary.config().cloud_name;
  const { api_key, api_secret } = cloudinary.config();
  const photoUpload = cloudName && api_key && api_secret
    ? { cloudName, apiKey: api_key, folder: userPhotoFolder(user.id) }
    : undefined;
  
  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-8">
      <h1 className="text-center">User Settings</h1>
      <div className="mt-8 grid gap-8 md:grid-cols-[1fr_1fr] md:items-start">
        <div className="space-y-2">
          <p>Username: {user.name}</p>
          <p>Email: {user.email}</p>
          <p>Last Updated: {user.updatedAt.toLocaleDateString()}</p>
        </div>
        <section aria-labelledby="profile-image-heading" className="flex flex-col items-center gap-4">
          <h2 id="profile-image-heading" className="text-center text-lg">Profile image</h2>
          {cloudName && profile.imagePublicId ? (
            <CldImage
              config={{ cloud: { cloudName } }}
              src={profile.imagePublicId}
              alt={`${user.name}'s profile image`}
              width={160}
              height={160}
              className="h-40 w-40 rounded-full object-cover"
            />
          ) : (
            <div className="flex h-40 w-40 items-center justify-center rounded-full border border-dashed text-sm">
              No image yet
            </div>
          )}
          <ProfileImageUploader photoUpload={photoUpload} />
        </section>
      </div>
    </main>
  )
}
