"use client";

import { useRef, useCallback } from "react";
import { AnimatePresence } from "motion/react";
import { motion } from "motion/react";
import type { Area } from "react-easy-crop";
import { useImageProcessor } from "./hooks/useImageProcessor";
import { CanvasDisplay } from "./components/editor/CanvasDisplay";
import { Controls } from "./components/editor/Controls";
import { ExportPanel } from "./components/editor/ExportPanel";
import { CropOverlay } from "./components/editor/CropOverlay";

export default function Home() {
  const {
    status,
    currentUrl,
    error,
    cropMode,
    uploadFile,
    removeBG,
    applyCrop,
    exportImage,
    reset,
    setCropMode,
    setError,
  } = useImageProcessor();

  const fileInputRef = useRef<HTMLInputElement>(null);

  const isProcessing = status === "loading" || status === "processing";
  const hasImage = !!currentUrl;

  const handleFileChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) uploadFile(file);
      // Reset input so the same file can be uploaded again
      e.target.value = "";
    },
    [uploadFile]
  );

  const handleDrop = useCallback(
    (file: File) => {
      uploadFile(file);
    },
    [uploadFile]
  );

  const handleCropApply = useCallback(
    (pixelCrop: Area) => {
      applyCrop({
        x: pixelCrop.x,
        y: pixelCrop.y,
        width: pixelCrop.width,
        height: pixelCrop.height,
      });
    },
    [applyCrop]
  );

  return (
    <main className="min-h-screen flex flex-col font-[family-name:var(--font-geist-sans)]">
      {/* ─── Navigation ─── */}
      <nav className="w-full border-b border-[var(--border)] px-6 py-4">
        <div className="max-w-6xl mx-auto flex justify-between items-center">
          <h1 className="text-sm font-bold tracking-[-0.02em]">
            IMAGE<span className="text-[var(--muted)]">.</span>STUDIO
          </h1>

          <div className="flex items-center gap-3">
            <span className="text-[10px] uppercase tracking-wider text-[var(--muted)] hidden sm:inline">
              Zero Backend · All Browser
            </span>
            <button
              onClick={() => fileInputRef.current?.click()}
              className="bg-white text-black px-4 py-1.5 text-xs font-medium hover:bg-gray-200 transition-colors cursor-pointer tracking-wide"
            >
              UPLOAD
            </button>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            onChange={handleFileChange}
            className="hidden"
            accept="image/*,.psd,.heic,.heif,.tiff,.tif"
          />
        </div>
      </nav>

      {/* ─── Workspace ─── */}
      <div className="flex-1 flex flex-col max-w-6xl mx-auto w-full px-6 py-6 gap-6">
        {/* Error Banner */}
        <AnimatePresence>
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="border border-red-500/30 bg-red-500/5 px-4 py-3 flex items-center justify-between"
            >
              <p className="text-xs text-red-400">{error}</p>
              <button
                onClick={() => setError(null)}
                className="text-red-400 hover:text-red-300 text-xs ml-4 cursor-pointer"
              >
                ✕
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Canvas Display */}
        <CanvasDisplay onDrop={handleDrop} />

        {/* Controls */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1, duration: 0.4 }}
        >
          <Controls
            hasImage={hasImage}
            isProcessing={isProcessing}
            onRemoveBG={removeBG}
            onCrop={() => setCropMode(true)}
            onReset={reset}
          />
        </motion.div>

        {/* Export Panel */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.4 }}
        >
          <ExportPanel hasImage={hasImage} onExport={exportImage} />
        </motion.div>
      </div>

      {/* ─── Footer ─── */}
      <footer className="border-t border-[var(--border)] px-6 py-4">
        <div className="max-w-6xl mx-auto flex justify-between items-center">
          <p className="text-[10px] text-[var(--muted)] tracking-wider uppercase">
            All processing happens in your browser
          </p>
          <p className="text-[10px] text-[var(--muted)] tracking-wider">
            PSD · HEIC · TIFF · PNG · WebP · JPG
          </p>
        </div>
      </footer>

      {/* ─── Crop Overlay ─── */}
      <AnimatePresence>
        {cropMode && currentUrl && (
          <CropOverlay
            imageUrl={currentUrl}
            onApply={handleCropApply}
            onCancel={() => setCropMode(false)}
          />
        )}
      </AnimatePresence>
    </main>
  );
}
