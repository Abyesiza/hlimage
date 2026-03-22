"use client";

import { useState } from "react";
import { Button } from "../ui/Button";

interface ExportPanelProps {
  hasImage: boolean;
  onExport: (format: string, quality: number) => void;
}

const FORMATS = [
  { label: "PNG", value: "image/png" },
  { label: "WebP", value: "image/webp" },
  { label: "JPG", value: "image/jpeg" },
  { label: "SVG", value: "image/svg+xml" },
];

export function ExportPanel({ hasImage, onExport }: ExportPanelProps) {
  const [format, setFormat] = useState("image/png");
  const [quality, setQuality] = useState(92);

  return (
    <div className="border border-[var(--border)] p-4 flex flex-col gap-4">
      <p className="uppercase text-[10px] tracking-[0.2em] text-[var(--muted)]">
        Export
      </p>

      <div className="flex flex-col sm:flex-row gap-4">
        {/* Format Selector */}
        <div className="flex-1">
          <label className="block text-[10px] uppercase tracking-wider text-[var(--muted)] mb-2">
            Format
          </label>
          <select
            value={format}
            onChange={(e) => setFormat(e.target.value)}
            className="w-full bg-[var(--surface)] text-white px-3 py-2.5 text-xs uppercase tracking-widest border border-[var(--border)] outline-none cursor-pointer hover:border-[var(--border-hover)] transition-colors"
          >
            {FORMATS.map((f) => (
              <option key={f.value} value={f.value}>
                {f.label}
              </option>
            ))}
          </select>
        </div>

        {/* Quality Slider */}
        {format !== "image/png" && format !== "image/svg+xml" && (
          <div className="flex-1">
            <label className="block text-[10px] uppercase tracking-wider text-[var(--muted)] mb-2">
              Quality · {quality}%
            </label>
            <div className="pt-2">
              <input
                type="range"
                min={10}
                max={100}
                step={1}
                value={quality}
                onChange={(e) => setQuality(Number(e.target.value))}
              />
            </div>
          </div>
        )}

        {/* Save Button */}
        <div className="flex items-end">
          <Button
            variant="primary"
            onClick={() => onExport(format, quality / 100)}
            disabled={!hasImage}
          >
            Save
          </Button>
        </div>
      </div>
    </div>
  );
}
