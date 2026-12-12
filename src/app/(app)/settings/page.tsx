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
    <main className="mx-auto w-full max-w-4xl px-5 py-8 sm:px-8 sm:py-12">
      <div className="mb-8"><p className="text-sm font-semibold uppercase tracking-[0.2em] text-[var(--secondary-color)]">Your account</p><h1 className="mt-1 text-4xl font-bold tracking-tight text-[var(--ink-color)]">Settings</h1><p className="mt-2 text-[var(--foreground)]">Manage your profile details and profile image.</p></div>
      <div className="grid gap-5 md:grid-cols-[0.85fr_1.15fr] md:items-start">
        <section className="rounded-3xl border border-[var(--primary-color)]/10 bg-white/80 p-5 shadow-sm sm:p-7" aria-labelledby="account-details-heading">
          <p className="text-sm font-semibold uppercase tracking-wider text-[var(--secondary-color)]">Account details</p><h2 id="account-details-heading" className="mb-6 mt-1 text-2xl font-bold text-[var(--ink-color)]">Your profile</h2>
          <div className="space-y-5 text-sm"><p><span className="font-semibold text-[var(--ink-color)]">Username</span><br /><span className="text-[var(--foreground)]">{user.name}</span></p><p><span className="font-semibold text-[var(--ink-color)]">Email</span><br /><span className="text-[var(--foreground)]">{user.email}</span></p><p><span className="font-semibold text-[var(--ink-color)]">Last updated</span><br /><span className="text-[var(--foreground)]">{user.updatedAt.toLocaleDateString()}</span></p></div>
        </section>
        <section aria-labelledby="profile-image-heading" className="rounded-3xl border border-[var(--primary-color)]/10 bg-white/80 p-5 shadow-sm sm:p-7">
          <p className="text-sm font-semibold uppercase tracking-wider text-[var(--secondary-color)]">Profile image</p><h2 id="profile-image-heading" className="mb-5 mt-1 text-2xl font-bold text-[var(--ink-color)]">Make it yours</h2>
          {cloudName && profile.imagePublicId ? (
            <CldImage
              config={{ cloud: { cloudName } }}
              src={profile.imagePublicId}
              alt={`${user.name}'s profile image`}
              width={640}
              height={480}
              className="aspect-[4/3] w-full rounded-2xl object-cover shadow-sm"
            />
          ) : (
            <div className="flex aspect-[4/3] w-full items-center justify-center rounded-2xl border border-dashed border-[var(--primary-color)]/25 bg-[var(--background)]/60 text-sm text-[var(--foreground)]">
              No image yet
            </div>
          )}
          <div className="mt-5"><ProfileImageUploader photoUpload={photoUpload} /></div>
        </section>
      </div>
    </main>
  )
}
