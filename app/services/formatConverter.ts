/**
 * Format Converter Service
 * Converts exotic formats (HEIC, PSD, TIFF) to browser-readable Blob URLs.
 * Standard formats pass through directly.
 */

type ConversionProgress = (stage: string) => void;

const STANDARD_TYPES = new Set([
  "image/png",
  "image/jpeg",
  "image/jpg",
  "image/webp",
  "image/avif",
  "image/gif",
  "image/svg+xml",
  "image/bmp",
]);

function getFormatFromFile(file: File): string {
  if (STANDARD_TYPES.has(file.type)) return "standard";

  const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
  if (ext === "heic" || ext === "heif" || file.type === "image/heic" || file.type === "image/heif")
    return "heic";
  if (ext === "psd" || file.type === "image/vnd.adobe.photoshop") return "psd";
  if (ext === "tiff" || ext === "tif" || file.type === "image/tiff") return "tiff";

  // Fallback: try as standard
  return "standard";
}

async function convertHeic(file: File, onProgress?: ConversionProgress): Promise<string> {
  onProgress?.("Loading HEIC decoder...");
  const heic2any = (await import("heic2any")).default;
  onProgress?.("Converting HEIC to PNG...");

  const result = await heic2any({
    blob: file,
    toType: "image/png",
    quality: 0.95,
  });

  const blob = Array.isArray(result) ? result[0] : result;
  return URL.createObjectURL(blob);
}

async function convertPsd(file: File, onProgress?: ConversionProgress): Promise<string> {
  onProgress?.("Loading PSD parser...");
  const { readPsd } = await import("ag-psd");
  onProgress?.("Parsing PSD layers...");

  const buffer = await file.arrayBuffer();
  const psd = readPsd(new Uint8Array(buffer) as unknown as ArrayBuffer, {
    skipLayerImageData: true,
    skipThumbnail: true,
  });

  if (!psd.canvas) {
    throw new Error("Could not render PSD — no composite image found.");
  }

  onProgress?.("Rendering PSD...");
  return new Promise<string>((resolve, reject) => {
    psd.canvas!.toBlob(
      (blob) => {
        if (blob) resolve(URL.createObjectURL(blob));
        else reject(new Error("Failed to export PSD canvas to blob"));
      },
      "image/png",
      1.0
    );
  });
}

async function convertTiff(file: File, onProgress?: ConversionProgress): Promise<string> {
  onProgress?.("Loading TIFF decoder...");
  const UTIF = await import("utif2");
  onProgress?.("Decoding TIFF...");

  const buffer = await file.arrayBuffer();
  const ifds = UTIF.decode(buffer);

  if (ifds.length === 0) {
    throw new Error("No image data found in TIFF file.");
  }

  UTIF.decodeImage(buffer, ifds[0]);
  const rgba = UTIF.toRGBA8(ifds[0]);
  const width = ifds[0].width;
  const height = ifds[0].height;

  onProgress?.("Rendering TIFF...");
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d")!;
  const imageData = ctx.createImageData(width, height);
  imageData.data.set(new Uint8Array(rgba));
  ctx.putImageData(imageData, 0, 0);

  return new Promise<string>((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) resolve(URL.createObjectURL(blob));
        else reject(new Error("Failed to export TIFF canvas to blob"));
      },
      "image/png",
      1.0
    );
  });
}

export async function convertToBrowserReadable(
  file: File,
  onProgress?: ConversionProgress
): Promise<string> {
  const format = getFormatFromFile(file);

  switch (format) {
    case "heic":
      return convertHeic(file, onProgress);
    case "psd":
      return convertPsd(file, onProgress);
    case "tiff":
      return convertTiff(file, onProgress);
    case "standard":
    default:
      return URL.createObjectURL(file);
  }
}

export { getFormatFromFile };
