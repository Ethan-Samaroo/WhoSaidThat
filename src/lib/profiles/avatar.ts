/** These match the avatars bucket, its policies, and profiles_avatar_path. Keep them in sync. */
export const AVATAR_BUCKET = "avatars";
export const AVATAR_TYPE = "image/jpeg";
export const AVATAR_MAX_BYTES = 512 * 1024;

/** Photos are squares with sides this many pixels long. */
export const AVATAR_SIZE = 512;

/** Each user has one photo at a fixed path, so a new one replaces the old one. */
export function getAvatarPath(userId: string): string {
  return `${userId}/avatar.jpg`;
}
