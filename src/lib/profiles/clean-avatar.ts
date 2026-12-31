import "server-only";

import sharp from "sharp";
import { AVATAR_SIZE } from "./avatar";

/**
 * Opens an uploaded photo and saves it again as a new square JPEG. That proves it's a real photo
 * and drops everything else in the file, such as hidden data. Returns undefined if it isn't valid.
 */
export async function cleanAvatar(
  upload: Uint8Array,
): Promise<Buffer | undefined> {
  // Checked first so that sharp never tries to open other formats, such as SVG.
  if (!isJpeg(upload)) return undefined;

  try {
    return await sharp(upload, {
      // Reject damaged photos instead of saving the part that can be read.
      failOn: "warning",
      // The app never sends more pixels than this. A small file can claim to be a huge image, and
      // this stops it before it's opened and uses up the server's memory.
      limitInputPixels: AVATAR_SIZE * AVATAR_SIZE,
    })
      .autoOrient()
      .resize(AVATAR_SIZE, AVATAR_SIZE)
      .jpeg({ quality: 85 })
      .toBuffer();
  } catch {
    return undefined;
  }
}

function isJpeg(bytes: Uint8Array): boolean {
  return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
}
