"use client";

import React from "react";
import clsx from "clsx";

type TabKey = "capture" | "analysis";

type TabsProps = {
  active: TabKey;
  onChange: (key: TabKey) => void;
};

export default function Tabs({ active, onChange }: TabsProps) {
  const base =
    "flex-1 text-center py-2 rounded-lg transition-colors text-sm font-medium";
  return (
    <div className="w-full">
      <div className="grid grid-cols-2 gap-2 p-1 bg-gray-100 rounded-xl">
        <button
          type="button"
          className={clsx(base, active === "capture" ? "bg-white" : "bg-transparent text-gray-600")}
          onClick={() => onChange("capture")}
        >
          Capture
        </button>
        <button
          type="button"
          className={clsx(base, active === "analysis" ? "bg-white" : "bg-transparent text-gray-600")}
          onClick={() => onChange("analysis")}
        >
          Analysis
        </button>
      </div>
    </div>
  );
}

export type { TabKey };


