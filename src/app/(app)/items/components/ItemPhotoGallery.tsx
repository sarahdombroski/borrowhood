import "server-only";
import { v2 as cloudinary } from "cloudinary";
import { CldImage } from "next-cloudinary";

export default function ItemPhotoGallery({ name, photoIds }: { name: string; photoIds: string[] }) {
  const cloudName = cloudinary.config().cloud_name;
  if (!cloudName || photoIds.length === 0) return null;

  return (
    <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
      {photoIds.map((photoId, index) => (
        <li key={photoId}>
          <CldImage
            config={{ cloud: { cloudName } }}
            src={photoId}
            alt={`${name}, photo ${index + 1}`}
            width={480}
            height={360}
            sizes="(max-width: 640px) 50vw, 33vw"
            className="aspect-[4/3] w-full rounded-2xl object-cover shadow-sm"
          />
        </li>
      ))}
    </ul>
  );
}
