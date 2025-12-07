"use client";

import Image from "next/image";
import { FaGithub } from "react-icons/fa6";
import AddWidgetButton from "../common/AddWidgetButton";
import ThemeToggle from "./ThemeToggle";
import { useThemeStore } from '@/store/useThemeStore';
import { useEffect, useState } from 'react';

export default function Header() {
  const theme = useThemeStore((s) => s.theme);
  const [persisted, setPersisted] = useState<string | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem('theme-storage');
      setPersisted(raw);
    } catch {}
  }, [theme]);

  return (
    <header
      className="
        sticky top-0 z-40
        bg-slate-900/80 backdrop-blur-md 
        border-b border-slate-800
        supports-[backdrop-filter]:backdrop-blur-lg
      "
    >
      <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
        
        {/* LEFT — Logo + Branding */}
        <div className="flex items-center gap-3 select-none">
          <Image
            src="/images/logo.png"
            alt="FinBoard logo"
            width={40}
            height={40}
            priority
            className="rounded-md"
          />

          <div className="flex flex-col leading-tight">
            <span className="text-2xl font-semibold text-emerald-400">
              FinBoard
            </span>

            <span className="text-sm text-slate-400 hidden md:block">
              Build custom finance dashboards with live API data
            </span>
          </div>
        </div>

        {/* RIGHT — Actions */}
        <div className="flex items-center gap-3 sm:gap-4">

          {/* Add Widget Button */}
          <AddWidgetButton />

          {/* Theme Toggle */}
          <ThemeToggle size="md" />

          {/* GitHub Button */}
          <a
            href="https://github.com"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Visit GitHub Repository"
            className="
              text-slate-400 hover:text-slate-200
              transition-colors text-xl
              hidden sm:inline-flex
            "
          >
            <FaGithub />
          </a>
          {/* Dev debug: show current theme + persisted value */}
          {process.env.NODE_ENV === 'development' && (
            <div className="ml-3 text-xs text-slate-400 px-2 py-1 rounded bg-slate-800 border border-slate-700">
              <div>theme: <strong className="text-emerald-300">{theme}</strong></div>
              <div className="truncate max-w-[180px]">stored: {persisted ?? '—'}</div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
