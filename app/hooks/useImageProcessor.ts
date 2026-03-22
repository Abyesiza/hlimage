/**
 * useImageProcessor Hook
 * Jotai atoms + custom hook managing the image pipeline:
 * Original → NoBG → Cropped → Export
 */

"use client";

import { atom, useAtom, useAtomValue, useSetAtom } from "jotai";
import { useCallback } from "react";
import { convertToBrowserReadable } from "../services/formatConverter";
import {
  removeBackground as removeBgService,
} from "../services/backgroundRemover";
import {
  urlToCanvas,
  cropCanvas,
  canvasToBlobUrl,
  exportCanvas,
  type CropArea,
} from "../utils/canvasHelpers";

// ─── Atoms ───

export type Status = "idle" | "loading" | "processing" | "done" | "error";

export const imageFileAtom = atom<File | null>(null);
export const statusAtom = atom<Status>("idle");
export const originalUrlAtom = atom<string | null>(null);
export const noBgUrlAtom = atom<string | null>(null);
export const croppedUrlAtom = atom<string | null>(null);
export const progressAtom = atom<number>(0);
export const errorAtom = atom<string | null>(null);
export const cropModeAtom = atom<boolean>(false);
export const conversionStageAtom = atom<string>("");

// Derived: current display URL (last applied stage wins)
export const currentUrlAtom = atom<string | null>((get) => {
  return get(croppedUrlAtom) ?? get(noBgUrlAtom) ?? get(originalUrlAtom);
});

// ─── Hook ───

export function useImageProcessor() {
  const [imageFile, setImageFile] = useAtom(imageFileAtom);
  const [status, setStatus] = useAtom(statusAtom);
  const [originalUrl, setOriginalUrl] = useAtom(originalUrlAtom);
  const [noBgUrl, setNoBgUrl] = useAtom(noBgUrlAtom);
  const [croppedUrl, setCroppedUrl] = useAtom(croppedUrlAtom);
  const [progress, setProgress] = useAtom(progressAtom);
  const [error, setError] = useAtom(errorAtom);
  const [cropMode, setCropMode] = useAtom(cropModeAtom);
  const setConversionStage = useSetAtom(conversionStageAtom);
  const currentUrl = useAtomValue(currentUrlAtom);

  const revokeUrl = useCallback((url: string | null) => {
    if (url) URL.revokeObjectURL(url);
  }, []);

  /** Upload a file: decode exotic formats, produce a viewable URL */
  const uploadFile = useCallback(
    async (file: File) => {
      try {
        // Clean up previous state
        revokeUrl(originalUrl);
        revokeUrl(noBgUrl);
        revokeUrl(croppedUrl);
        setNoBgUrl(null);
        setCroppedUrl(null);
        setError(null);
        setProgress(0);
        setCropMode(false);

        setImageFile(file);
        setStatus("loading");
        setConversionStage("Detecting format...");

        const url = await convertToBrowserReadable(file, (stage) => {
          setConversionStage(stage);
        });

        setOriginalUrl(url);
        setStatus("done");
        setConversionStage("");
      } catch (err) {
        setStatus("error");
        setError(err instanceof Error ? err.message : "Failed to load image");
        setConversionStage("");
      }
    },
    [
      originalUrl,
      noBgUrl,
      croppedUrl,
      revokeUrl,
      setImageFile,
      setStatus,
      setOriginalUrl,
      setNoBgUrl,
      setCroppedUrl,
      setError,
      setProgress,
      setCropMode,
      setConversionStage,
    ]
  );

  /** Remove background from the current image */
  const removeBG = useCallback(async () => {
    const sourceUrl = croppedUrl ?? originalUrl;
    if (!sourceUrl) return;

    try {
      setStatus("processing");
      setProgress(0);
      setError(null);

      const resultUrl = await removeBgService(sourceUrl, (p) => {
        setProgress(p);
      });

      revokeUrl(noBgUrl);
      setNoBgUrl(resultUrl);
      // Clear cropped since we're re-processing
      revokeUrl(croppedUrl);
      setCroppedUrl(null);
      setStatus("done");
      setProgress(100);
    } catch (err) {
      setStatus("error");
      setError(
        err instanceof Error ? err.message : "Background removal failed"
      );
    }
  }, [
    originalUrl,
    noBgUrl,
    croppedUrl,
    revokeUrl,
    setStatus,
    setProgress,
    setError,
    setNoBgUrl,
    setCroppedUrl,
  ]);

  /** Apply a crop to the current image */
  const applyCrop = useCallback(
    async (area: CropArea) => {
      const sourceUrl = noBgUrl ?? originalUrl;
      if (!sourceUrl) return;

      try {
        setStatus("processing");
        setCropMode(false);

        const canvas = await urlToCanvas(sourceUrl);
        const cropped = cropCanvas(canvas, area);
        const blobUrl = await canvasToBlobUrl(cropped);

        revokeUrl(croppedUrl);
        setCroppedUrl(blobUrl);
        setStatus("done");
      } catch (err) {
        setStatus("error");
        setError(err instanceof Error ? err.message : "Crop failed");
      }
    },
    [
      originalUrl,
      noBgUrl,
      croppedUrl,
      revokeUrl,
      setStatus,
      setCropMode,
      setCroppedUrl,
      setError,
    ]
  );

  /** Export the current image in the requested format */
  const exportImage = useCallback(
    async (format: string = "image/png", quality: number = 0.92) => {
      const sourceUrl = currentUrl;
      if (!sourceUrl) return;

      try {
        const canvas = await urlToCanvas(sourceUrl);
        await exportCanvas(canvas, format, quality);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Export failed");
      }
    },
    [currentUrl, setError]
  );

  /** Reset everything back to idle */
  const reset = useCallback(() => {
    revokeUrl(originalUrl);
    revokeUrl(noBgUrl);
    revokeUrl(croppedUrl);
    setImageFile(null);
    setOriginalUrl(null);
    setNoBgUrl(null);
    setCroppedUrl(null);
    setStatus("idle");
    setProgress(0);
    setError(null);
    setCropMode(false);
    setConversionStage("");
  }, [
    originalUrl,
    noBgUrl,
    croppedUrl,
    revokeUrl,
    setImageFile,
    setOriginalUrl,
    setNoBgUrl,
    setCroppedUrl,
    setStatus,
    setProgress,
    setError,
    setCropMode,
    setConversionStage,
  ]);

  return {
    // State
    imageFile,
    status,
    originalUrl,
    noBgUrl,
    croppedUrl,
    currentUrl,
    progress,
    error,
    cropMode,

    // Actions
    uploadFile,
    removeBG,
    applyCrop,
    exportImage,
    reset,
    setCropMode,
    setError,
  };
}
