"use client";

import { useState, useCallback } from "react";
import Cropper from "react-easy-crop";
import type { Area, Point } from "react-easy-crop";
import { motion } from "motion/react";
import { Button } from "../ui/Button";

interface CropOverlayProps {
  imageUrl: string;
  onApply: (pixelCrop: Area) => void;
  onCancel: () => void;
}

const ASPECT_RATIOS = [
  { label: "Free", value: undefined },
  { label: "1:1", value: 1 },
  { label: "4:3", value: 4 / 3 },
  { label: "16:9", value: 16 / 9 },
  { label: "3:2", value: 3 / 2 },
];

export function CropOverlay({ imageUrl, onApply, onCancel }: CropOverlayProps) {
  const [crop, setCrop] = useState<Point>({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [aspectIdx, setAspectIdx] = useState(0);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState<Area | null>(null);

  const onCropComplete = useCallback(
    (_croppedArea: Area, croppedAreaPixels: Area) => {
      setCroppedAreaPixels(croppedAreaPixels);
    },
    []
  );

  const handleApply = () => {
    if (croppedAreaPixels) {
      onApply(croppedAreaPixels);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 bg-black flex flex-col"
    >
      {/* Crop Area */}
      <div className="flex-1 relative">
        <Cropper
          image={imageUrl}
          crop={crop}
          zoom={zoom}
          aspect={ASPECT_RATIOS[aspectIdx].value}
          onCropChange={setCrop}
          onZoomChange={setZoom}
          onCropComplete={onCropComplete}
          style={{
            containerStyle: { background: "#000" },
            cropAreaStyle: {
              border: "1px solid rgba(255,255,255,0.6)",
            },
          }}
        />
      </div>

      {/* Controls Bar */}
      <div className="border-t border-[var(--border)] bg-[#050505] p-4 flex flex-col sm:flex-row items-center gap-4">
        {/* Aspect Ratio Buttons */}
        <div className="flex gap-1">
          {ASPECT_RATIOS.map((ar, i) => (
            <button
              key={ar.label}
              onClick={() => setAspectIdx(i)}
              className={`
                px-3 py-1.5 text-[10px] uppercase tracking-wider transition-colors cursor-pointer
                ${
                  i === aspectIdx
                    ? "bg-white text-black"
                    : "text-[var(--muted)] hover:text-white"
                }
              `}
            >
              {ar.label}
            </button>
          ))}
        </div>

        {/* Zoom Slider */}
        <div className="flex items-center gap-3 flex-1 max-w-xs">
          <span className="text-[10px] uppercase tracking-wider text-[var(--muted)]">
            Zoom
          </span>
          <input
            type="range"
            min={1}
            max={3}
            step={0.01}
            value={zoom}
            onChange={(e) => setZoom(Number(e.target.value))}
            className="flex-1"
          />
        </div>

        {/* Action Buttons */}
        <div className="flex gap-2">
          <Button variant="ghost" onClick={onCancel}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handleApply}>
            Apply Crop
          </Button>
        </div>
      </div>
    </motion.div>
  );
}
