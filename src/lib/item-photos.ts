export const MAX_ITEM_PHOTOS = 5;

export function itemPhotoFolder(userId: string) {
  return `lending-library/items/user-${userId}`;
}

export function userPhotoFolder(userId: string) {
  return `lending-library/users/user-${userId}`;
}

export function isItemPhotoForUser(publicId: string, userId: string) {
  const prefix = `${itemPhotoFolder(userId)}/`;
  return publicId.startsWith(prefix) && /^[\w-]+$/.test(publicId.slice(prefix.length));
}

export function isUserPhotoForUser(publicId: string, userId: string) {
  const prefix = `${userPhotoFolder(userId)}/`;
  return publicId.startsWith(prefix) && /^[\w-]+$/.test(publicId.slice(prefix.length));
}
