"use client";

import { useAtomValue } from "jotai";
import { motion, AnimatePresence } from "motion/react";
import { useCallback, useState, useRef } from "react";
import {
  statusAtom,
  currentUrlAtom,
  progressAtom,
  conversionStageAtom,
} from "../../hooks/useImageProcessor";

interface CanvasDisplayProps {
  onDrop: (file: File) => void;
}

export function CanvasDisplay({ onDrop }: CanvasDisplayProps) {
  const status = useAtomValue(statusAtom);
  const currentUrl = useAtomValue(currentUrlAtom);
  const progress = useAtomValue(progressAtom);
  const conversionStage = useAtomValue(conversionStageAtom);
  const [isDragOver, setIsDragOver] = useState(false);
  const dropRef = useRef<HTMLDivElement>(null);

  const isWorking = status === "loading" || status === "processing";

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setIsDragOver(false);

      const file = e.dataTransfer.files[0];
      if (file) onDrop(file);
    },
    [onDrop]
  );

  return (
    <div
      ref={dropRef}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={`
        w-full flex-1 min-h-[400px] md:min-h-[500px] relative overflow-hidden
        border border-[var(--border)] transition-all duration-200
        ${isDragOver ? "border-white bg-white/[0.02]" : ""}
        ${currentUrl ? "checkerboard" : "bg-[#050505]"}
      `}
    >
      {/* Image Preview */}
      <AnimatePresence mode="wait">
        {currentUrl && (
          <motion.div
            key={currentUrl}
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
            className="absolute inset-0 flex items-center justify-center p-4"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={currentUrl}
              alt="Preview"
              className="max-h-full max-w-full object-contain select-none"
              draggable={false}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Empty State */}
      {!currentUrl && !isWorking && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-4">
          <div className="w-12 h-12 border border-[var(--border)] flex items-center justify-center">
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              className="text-[var(--muted)]"
            >
              <path d="M12 5v14M5 12h14" />
            </svg>
          </div>
          <p className="text-[var(--muted)] uppercase text-xs tracking-[0.2em] text-center">
            Drop image here or click Upload
          </p>
          <p className="text-[var(--muted)]/50 text-[10px] tracking-wider">
            PNG · JPG · WebP · HEIC · PSD · TIFF
          </p>
        </div>
      )}

      {/* Processing Overlay */}
      <AnimatePresence>
        {isWorking && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="absolute inset-0 bg-black/80 backdrop-blur-sm flex flex-col items-center justify-center gap-4 z-10"
          >
            {/* Spinner */}
            <div className="relative">
              <div className="w-10 h-10 border border-[var(--border)] rounded-full" />
              <div className="absolute inset-0 w-10 h-10 border-t border-white rounded-full animate-spin" />
            </div>

            <span className="uppercase text-xs tracking-[0.2em] text-[var(--muted)]">
              {status === "loading"
                ? conversionStage || "Loading..."
                : `Processing${progress > 0 ? ` · ${progress}%` : "..."}`}
            </span>

            {/* Progress Bar */}
            {status === "processing" && progress > 0 && (
              <div className="w-48 h-[2px] bg-[var(--border)] overflow-hidden">
                <motion.div
                  className="h-full bg-white"
                  initial={{ width: 0 }}
                  animate={{ width: `${progress}%` }}
                  transition={{ duration: 0.3, ease: "easeOut" }}
                />
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Drag Overlay */}
      <AnimatePresence>
        {isDragOver && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/90 flex items-center justify-center z-20 border-2 border-dashed border-white"
          >
            <p className="uppercase text-xs tracking-[0.2em]">Drop to upload</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
