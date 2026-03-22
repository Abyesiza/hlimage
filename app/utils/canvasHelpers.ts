/**
 * Canvas Helpers
 * Utility functions for canvas operations: crop, export, URL loading.
 */

export interface CropArea {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** Load an image URL into an offscreen canvas */
export function urlToCanvas(url: string): Promise<HTMLCanvasElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      const ctx = canvas.getContext("2d");
      if (!ctx) return reject(new Error("Canvas 2D context not available"));
      ctx.drawImage(img, 0, 0);
      resolve(canvas);
    };
    img.onerror = () => reject(new Error("Failed to load image"));
    img.src = url;
  });
}

/** Crop a canvas to the given pixel area */
export function cropCanvas(
  source: HTMLCanvasElement,
  area: CropArea
): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = area.width;
  canvas.height = area.height;
  const ctx = canvas.getContext("2d")!;
  ctx.drawImage(
    source,
    area.x,
    area.y,
    area.width,
    area.height,
    0,
    0,
    area.width,
    area.height
  );
  return canvas;
}

/** Convert a canvas to a Blob */
export function canvasToBlob(
  canvas: HTMLCanvasElement,
  format: string = "image/png",
  quality: number = 0.92
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) resolve(blob);
        else reject(new Error("Canvas toBlob failed"));
      },
      format,
      quality
    );
  });
}

/** Convert canvas to Blob URL */
export async function canvasToBlobUrl(
  canvas: HTMLCanvasElement,
  format: string = "image/png",
  quality: number = 0.92
): Promise<string> {
  const blob = await canvasToBlob(canvas, format, quality);
  return URL.createObjectURL(blob);
}

/** Convert canvas to SVG string using imagetracerjs (vectorization) */
export async function canvasToSvg(canvas: HTMLCanvasElement): Promise<string> {
  const ImageTracer = (await import("imagetracerjs")).default;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas 2D context not available");
  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  return ImageTracer.imagedataToSVG(imageData, {
    numberofcolors: 64,
    blurradius: 0,
    blurdelta: 20,
    strokewidth: 0,
    scale: 1,
    ltres: 1,
    qtres: 1,
    pathomit: 8,
  });
}

/** Trigger a file download from a string or blob */
function downloadFile(content: Blob | string, filename: string, mimeType: string) {
  const blob =
    typeof content === "string"
      ? new Blob([content], { type: mimeType })
      : content;
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.download = filename;
  link.href = url;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** Export (download) a canvas as a file */
export async function exportCanvas(
  canvas: HTMLCanvasElement,
  format: string = "image/png",
  quality: number = 0.92,
  filename?: string
): Promise<void> {
  // SVG vectorization path
  if (format === "image/svg+xml") {
    const svgString = await canvasToSvg(canvas);
    const name = filename || "image-studio-export.svg";
    downloadFile(svgString, name, "image/svg+xml");
    return;
  }

  // Raster export path
  const blob = await canvasToBlob(canvas, format, quality);
  const ext = format.split("/")[1] || "png";
  const name = filename || `image-studio-export.${ext}`;
  downloadFile(blob, name, format);
}
