"use client";

import { Button } from "../ui/Button";

interface ControlsProps {
  hasImage: boolean;
  isProcessing: boolean;
  onRemoveBG: () => void;
  onCrop: () => void;
  onReset: () => void;
}

export function Controls({
  hasImage,
  isProcessing,
  onRemoveBG,
  onCrop,
  onReset,
}: ControlsProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
      <Button
        variant="outline"
        onClick={onRemoveBG}
        disabled={!hasImage || isProcessing}
        loading={isProcessing}
      >
        Remove Background
      </Button>

      <Button
        variant="outline"
        onClick={onCrop}
        disabled={!hasImage || isProcessing}
      >
        Crop &amp; Resize
      </Button>

      <Button
        variant="ghost"
        onClick={onReset}
        disabled={!hasImage || isProcessing}
      >
        Reset
      </Button>
    </div>
  );
}
