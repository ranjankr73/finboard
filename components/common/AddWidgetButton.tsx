"use client";

import { FaPlus } from "react-icons/fa";
import { useModalStore } from "@/store/useModalStore";
import React from "react";

interface AddWidgetButtonProps {
  size?: "sm" | "md" | "lg";
  fullWidth?: boolean;
}

export default function AddWidgetButton({
  size = "md",
  fullWidth = false,
}: AddWidgetButtonProps) {
  const { openModal } = useModalStore();

  const sizeClasses = {
    sm: "px-3 py-1.5 text-sm",
    md: "px-4 py-2 text-sm",
    lg: "px-5 py-3 text-base",
  };

  return (
    <button
      onClick={openModal}
      aria-label="Add new widget"
      className={`
        flex items-center justify-center gap-2
        rounded-md border transition-colors select-none
        bg-emerald-500/10 hover:bg-emerald-500/20
        text-emerald-400 border-emerald-500/30
        focus:outline-none focus:ring-2 focus:ring-emerald-400/40
        active:scale-[0.97]
        ${sizeClasses[size]}
        ${fullWidth ? "w-full" : ""}
      `}
    >
      <FaPlus className="w-3 h-3" />
      <span>Add Widget</span>
    </button>
  );
}
