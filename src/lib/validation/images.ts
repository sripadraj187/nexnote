import type { ImageMediaType } from "@/types/ai";

export const MAX_IMAGE_UPLOAD_BYTES = 3 * 1024 * 1024;

const SUPPORTED_IMAGE_TYPES: ImageMediaType[] = [
  "image/jpeg",
  "image/png",
  "image/gif",
  "image/webp",
];

export function readImageFile(
  file: File
): Promise<{ base64: string; previewUrl: string; mediaType: ImageMediaType }> {
  if (!SUPPORTED_IMAGE_TYPES.includes(file.type as ImageMediaType)) {
    return Promise.reject(new Error("Choose a JPEG, PNG, GIF, or WEBP image."));
  }

  if (file.size > MAX_IMAGE_UPLOAD_BYTES) {
    return Promise.reject(new Error("Images must be 3 MB or smaller."));
  }

  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("The image could not be read. Try another file."));
    reader.onload = () => {
      if (typeof reader.result !== "string") {
        reject(new Error("The image could not be read. Try another file."));
        return;
      }

      const separatorIndex = reader.result.indexOf(",");
      if (separatorIndex < 0) {
        reject(new Error("The image could not be read. Try another file."));
        return;
      }

      resolve({
        base64: reader.result.slice(separatorIndex + 1),
        previewUrl: reader.result,
        mediaType: file.type as ImageMediaType,
      });
    };
    reader.readAsDataURL(file);
  });
}