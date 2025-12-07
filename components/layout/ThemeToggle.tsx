"use client";

import { useEffect, useState } from "react";
import { Sun, Moon } from "lucide-react";
import { useThemeStore } from "@/store/useThemeStore";

interface ThemeToggleProps {
  size?: "sm" | "md" | "lg";
}

export default function ThemeToggle({ size = "md" }: ThemeToggleProps) {
  const { theme, toggleTheme } = useThemeStore();
  const [mounted, setMounted] = useState(false);

  // Avoid hydration mismatch by applying theme on client only
  useEffect(() => {
    setMounted(true);

    document.documentElement.classList.remove("light", "dark");
    document.documentElement.classList.add(theme);
    document.documentElement.style.colorScheme = theme;
  }, [theme]);

  if (!mounted) return null; // prevents SSR mismatch

  const sizeClasses = {
    sm: "w-8 h-8",
    md: "w-10 h-10",
    lg: "w-12 h-12",
  };

  return (
    <button
      aria-label={`Activate ${theme === "dark" ? "light" : "dark"} mode`}
      onClick={toggleTheme}
      className={`
        flex items-center justify-center rounded-lg
        border transition-all duration-200
        bg-slate-800/70 hover:bg-slate-700
        dark:bg-slate-900/70 dark:hover:bg-slate-800
        text-slate-200 hover:text-white
        border-slate-700 dark:border-slate-600
        focus:outline-none focus:ring-2 focus:ring-emerald-400/40
        active:scale-[0.95]
        ${sizeClasses[size]}
      `}
    >
      <span className="transition-transform duration-300">
        {theme === "dark" ? (
          <Sun className="w-5 h-5 text-yellow-300" />
        ) : (
          <Moon className="w-5 h-5 text-blue-300" />
        )}
      </span>
    </button>
  );
}
