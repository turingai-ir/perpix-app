import { convertImageInWorker } from "@/shared/lib/worker/media-utility-client";

export function getClipboardImage(data: DataTransfer): File | null {
  return (
    Array.from(data.files).find((file) => file.type.startsWith("image/")) ??
    Array.from(data.items)
      .find((item) => item.kind === "file" && item.type.startsWith("image/"))
      ?.getAsFile() ??
    null
  );
}

export async function toClipboardImageFile(
  blob: Blob,
  acceptedContentTypes: readonly string[],
): Promise<File | undefined> {
  let image = blob;
  if (!acceptedContentTypes.includes(blob.type)) {
    let outputType: string | undefined;
    if (acceptedContentTypes.includes("image/png")) {
      outputType = "image/png";
    } else if (acceptedContentTypes.includes("image/jpeg")) {
      outputType = "image/jpeg";
    }
    if (!blob.type.startsWith("image/") || !outputType) return;
    image = await convertClipboardImage(blob, outputType);
  }

  const extension = image.type === "image/jpeg" ? "jpg" : image.type.slice(6);
  return new File([image], `clipboard-${Date.now()}.${extension}`, {
    type: image.type,
  });
}

async function convertClipboardImage(blob: Blob, outputType: string) {
  return convertImageInWorker(blob, outputType);
}
