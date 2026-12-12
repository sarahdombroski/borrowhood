"use client";
import { useId, useRef } from "react";
import { CldUploadWidget } from "next-cloudinary";
import toast from "react-hot-toast";
import { MAX_ITEM_PHOTOS } from "@/lib/item-photos";

export type PhotoUploadConfig = { cloudName: string; apiKey: string; folder: string };

export default function PhotoUploader({ config, disabled, onUploaded, onOpenChange, maxFiles = MAX_ITEM_PHOTOS, buttonLabel = "Add photos" }: {
  config: PhotoUploadConfig;
  disabled: boolean;
  onUploaded: (publicId: string) => void;
  onOpenChange: (open: boolean) => void;
  maxFiles?: number;
  buttonLabel?: string;
}) {
  const containerId = `item-photos-${useId().replace(/[^\w-]/g, "")}`;
  const uploadedIds = useRef(new Set<string>());
  return (
    <>
      <CldUploadWidget
        config={{ cloud: { cloudName: config.cloudName, apiKey: config.apiKey } }}
        signatureEndpoint="/api/sign-cloudinary-params"
        options={{
          maxFiles,
          sources: ["local", "camera"],
          resourceType: "image",
          clientAllowedFormats: ["jpg", "jpeg", "png", "webp", "heic"],
          maxFileSize: 10_000_000,
          folder: config.folder,
          inlineContainer: `#${containerId}`,
          showUploadMoreButton: false,
          preBatch: (done: (options?: { cancel: boolean }) => void, { files }: { files: unknown[] }) => {
            if (uploadedIds.current.size + files.length > maxFiles) {
              toast.error(`You can add up to ${maxFiles} ${maxFiles === 1 ? "image" : "photos"}.`);
              done({ cancel: true });
              return;
            }
            done();
          },
        }}
        onOpen={() => onOpenChange(true)}
        onClose={() => onOpenChange(false)}
        onError={() => toast.error("Photo upload failed. Please try again.")}
        onQueuesEnd={(_, { close }) => close()}
        onSuccess={(result) => {
          if (typeof result.info === "object" && result.info?.public_id) {
            uploadedIds.current.add(result.info.public_id);
            onUploaded(result.info.public_id);
          }
        }}
      >
        {({ open, isLoading }) => (
          <button type="button" disabled={disabled || isLoading} onClick={() => open()} className="rounded-full border border-[var(--primary-color)]/25 px-4 py-2 text-sm font-bold text-[var(--primary-color)] transition hover:bg-[var(--primary-color)]/10 disabled:cursor-not-allowed disabled:opacity-50">
            {buttonLabel}
          </button>
        )}
      </CldUploadWidget>
      <div id={containerId} />
    </>
  );
}
