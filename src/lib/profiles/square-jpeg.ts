import { AVATAR_SIZE, AVATAR_TYPE } from "./avatar";

/** Shown when the browser can't read a file, such as a HEIC photo outside Safari. */
export const UNREADABLE_PHOTO =
  "We couldn't open that file. Try a JPEG or PNG photo.";

/**
 * Crops a photo to the center and shrinks it, which keeps it well under the upload limit.
 * Redrawing the photo also removes hidden data such as the location where it was taken.
 * Only works in the browser, and throws when the file can't be opened.
 */
export async function toSquareJpeg(file: File): Promise<Blob> {
  const image = await createImageBitmap(file);
  const side = Math.min(image.width, image.height);

  const canvas = document.createElement("canvas");
  canvas.width = AVATAR_SIZE;
  canvas.height = AVATAR_SIZE;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Canvas is not available.");

  // JPEG has no transparency, and see-through areas would turn black.
  context.fillStyle = "white";
  context.fillRect(0, 0, AVATAR_SIZE, AVATAR_SIZE);
  context.imageSmoothingQuality = "high";
  context.drawImage(
    image,
    (image.width - side) / 2,
    (image.height - side) / 2,
    side,
    side,
    0,
    0,
    AVATAR_SIZE,
    AVATAR_SIZE,
  );
  image.close();

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) =>
        blob ? resolve(blob) : reject(new Error("Could not create a JPEG.")),
      AVATAR_TYPE,
      0.85,
    );
  });
}
