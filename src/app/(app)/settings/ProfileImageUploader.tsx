"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import PhotoUploader, { type PhotoUploadConfig } from "@/app/components/PhotoUploader";
import { saveProfileImage } from "./actions";

export default function ProfileImageUploader({ photoUpload }: { photoUpload?: PhotoUploadConfig }) {
  const [isPending, startTransition] = useTransition();
  const [uploaderOpen, setUploaderOpen] = useState(false);
  const router = useRouter();

  function handleUploaded(publicId: string) {
    startTransition(async () => {
      const result = await saveProfileImage(publicId);
      if (!result.ok) {
        toast.error(result.error.message);
        return;
      }
      toast.success("Profile image saved");
      router.refresh();
    });
  }

  if (!photoUpload) {
    return <p className="text-sm text-[var(--foreground)]">Photo uploads are unavailable.</p>;
  }

  return (
    <PhotoUploader
      config={photoUpload}
      disabled={isPending || uploaderOpen}
      maxFiles={1}
      buttonLabel={isPending ? "Saving..." : "Add image"}
      onOpenChange={setUploaderOpen}
      onUploaded={handleUploaded}
    />
  );
}
