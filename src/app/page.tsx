"use client";
import Image from "next/image";
import React from "react";
import Tabs, { TabKey } from "../components/Tabs";
import CameraCapture from "../components/CameraCapture";
import { haptics, play, sounds } from "../lib/feedback";

export default function Home() {
  const [active, setActive] = React.useState<TabKey>("capture");
  const [imageDataUrl, setImageDataUrl] = React.useState<string>("");
  const [result, setResult] = React.useState<string>("");
  const [loading, setLoading] = React.useState<boolean>(false);
  const [error, setError] = React.useState<string>("");

  const analyze = async () => {
    if (!imageDataUrl) return;
    haptics.light?.();
    play(sounds.tap);
    setLoading(true);
    setError("");
    setResult("");
    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ imageDataUrl }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed");
      setResult(json.result as string);
      haptics.success?.();
      play(sounds.success);
      setActive("analysis");
    } catch (e: any) {
      setError(e.message || "Something went wrong");
      haptics.error?.();
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-gradient-to-b from-white to-gray-50 text-gray-900">
      <div className="max-w-3xl mx-auto px-6 py-10">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <Image src="/globe.svg" alt="logo" width={28} height={28} />
            <h1 className="text-xl font-semibold">Indo Tribe Finder</h1>
          </div>
        </div>

        <div className="mb-6">
          <Tabs active={active} onChange={setActive} />
        </div>

        {active === "capture" ? (
          <div className="space-y-4">
            <CameraCapture onImageSelected={setImageDataUrl} />
            <div className="flex gap-3">
              <button
                type="button"
                onClick={analyze}
                disabled={!imageDataUrl || loading}
                className="rounded-lg bg-black text-white px-4 py-2 disabled:opacity-40"
              >
                {loading ? "Analyzing..." : "Analyze Fabric"}
              </button>
              {error && <p className="text-sm text-red-600">{error}</p>}
            </div>
          </div>
        ) : (
          <div className="space-y-4" draggable={false}>
            <div className="rounded-xl border bg-white p-4">
              {result ? (
                <div className="whitespace-pre-wrap leading-relaxed">
                  {result}
                </div>
              ) : (
                <p className="text-gray-600">No analysis yet. Capture a photo to begin.</p>
              )}
            </div>
            <button
              type="button"
              onClick={() => {
                haptics.medium?.();
                play(sounds.tap);
                setActive("capture");
              }}
              className="rounded-lg border px-4 py-2 hover:bg-gray-50"
            >
              Back to Capture
            </button>
          </div>
        )}
      </div>
    </main>
  );
}
