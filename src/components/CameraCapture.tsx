"use client";

import React from "react";
import { Camera, ImageIcon, RefreshCw } from "lucide-react";
import { haptics, play, sounds } from "../lib/feedback";

type CameraCaptureProps = {
  onImageSelected: (dataUrl: string) => void;
  className?: string;
};

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

async function downscaleImageDataUrl(
  dataUrl: string,
  maxDimension = 1280,
  quality = 0.8
): Promise<string> {
  // Create an image element to draw to canvas
  const img = document.createElement("img");
  img.decoding = "async";
  img.loading = "eager";
  await new Promise<void>((resolve, reject) => {
    img.onload = () => resolve();
    img.onerror = () => reject(new Error("Failed to load image"));
    img.src = dataUrl;
  });

  const { width, height } = img;
  const scale = Math.min(1, maxDimension / Math.max(width, height));
  const targetW = Math.round(width * scale);
  const targetH = Math.round(height * scale);

  const canvas = document.createElement("canvas");
  canvas.width = targetW;
  canvas.height = targetH;
  const ctx = canvas.getContext("2d");
  if (!ctx) return dataUrl;
  ctx.drawImage(img, 0, 0, targetW, targetH);
  return canvas.toDataURL("image/jpeg", quality);
}

export default function CameraCapture({ onImageSelected, className }: CameraCaptureProps) {
  const [preview, setPreview] = React.useState<string | null>(null);
  const fileInputRef = React.useRef<HTMLInputElement | null>(null);

  const handlePick = () => {
    haptics.light?.();
    play(sounds.tap);
    fileInputRef.current?.click();
  };

  const handleFile = async (file: File | null) => {
    if (!file) return;
    const dataUrl = await readFileAsDataUrl(file);
    const downscaled = await downscaleImageDataUrl(dataUrl);
    setPreview(downscaled);
    onImageSelected(downscaled);
    play(sounds.capture);
    haptics.medium?.();
  };

  return (
    <div className={className}>
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*;capture=camera"
        capture="environment"
        aria-label="Upload fabric photo"
        className="hidden"
        onChange={(e) => handleFile(e.target.files?.[0] ?? null)}
      />

      {!preview ? (
        <div className="flex flex-col items-center justify-center gap-4 p-8 border border-dashed rounded-xl bg-white/50 dark:bg-black/20">
          <Camera className="h-12 w-12 text-gray-600" />
          <button
            type="button"
            onClick={handlePick}
            className="inline-flex items-center gap-2 rounded-lg bg-black text-white px-4 py-2 hover:bg-black/90 active:scale-[0.99]"
          >
            <span>Open Camera</span>
          </button>
          <p className="text-xs text-gray-500">Or upload a photo of the fabric</p>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          <div className="relative overflow-hidden rounded-xl border bg-white">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={preview} alt="Selected fabric" className="w-full h-auto" />
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => {
                haptics.light?.();
                play(sounds.tap);
                handlePick();
              }}
              className="inline-flex items-center gap-2 rounded-lg border px-3 py-2 hover:bg-gray-50"
            >
              <ImageIcon className="h-4 w-4" />
              <span>Choose different photo</span>
            </button>
            <button
              type="button"
              onClick={() => {
                haptics.medium?.();
                play(sounds.tap);
                setPreview(null);
                onImageSelected("");
              }}
              className="inline-flex items-center gap-2 rounded-lg border px-3 py-2 hover:bg-gray-50"
            >
              <RefreshCw className="h-4 w-4" />
              <span>Retake</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}


