"use client";

import { useState, useRef } from "react";
import { Globe, Monitor, Sun, Moon } from "lucide-react";
import type { Theme, Locale } from "@/lib/types";
import { LOCALES } from "@/lib/types";

export default function NavBar({
  theme,
  setTheme,
  locale,
  setLocale,
}: {
  theme: Theme;
  setTheme: (t: Theme) => void;
  locale: Locale;
  setLocale: (l: Locale) => void;
}) {
  const [localeOpen, setLocaleOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const isDark = theme === "dark";

  return (
    <header
      className={`sticky top-0 z-50 border-b backdrop-blur-xl ${
        isDark
          ? "border-zinc-800/70 bg-black/70"
          : "border-zinc-300/60 bg-white/70"
      }`}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <Monitor className={`h-5 w-5 ${isDark ? "text-zinc-400" : "text-zinc-600"}`} />
            <span className={`text-sm font-semibold tracking-wide ${isDark ? "text-zinc-200" : "text-zinc-800"}`}>
              SERVER<span className={isDark ? "text-zinc-500" : "text-zinc-400"}>.STATUS</span>
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative" ref={dropdownRef}>
            <button
              onClick={() => setLocaleOpen(!localeOpen)}
              className={`flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                isDark
                  ? "border-zinc-700 bg-zinc-800/80 text-zinc-300 hover:bg-zinc-700"
                  : "border-zinc-300 bg-zinc-100 text-zinc-700 hover:bg-zinc-200"
              }`}
            >
              <Globe className="h-3.5 w-3.5" />
              <span>{LOCALES.find((l) => l.code === locale)?.flag}</span>
              <span className="hidden sm:inline">
                {LOCALES.find((l) => l.code === locale)?.label}
              </span>
              <span className="text-zinc-500">▼</span>
            </button>

            {localeOpen && (
              <div
                className={`absolute right-0 top-full mt-2 w-40 overflow-hidden rounded-xl border shadow-2xl ${
                  isDark
                    ? "border-zinc-700 bg-zinc-900"
                    : "border-zinc-300 bg-white"
                }`}
              >
                {LOCALES.map((l) => (
                  <button
                    key={l.code}
                    onClick={() => {
                      setLocale(l.code);
                      setLocaleOpen(false);
                    }}
                    className={`flex w-full items-center gap-3 px-4 py-2.5 text-sm transition-colors ${
                      locale === l.code
                        ? isDark
                          ? "bg-zinc-800 text-zinc-100"
                          : "bg-zinc-100 text-zinc-900"
                        : isDark
                        ? "text-zinc-400 hover:bg-zinc-800/60"
                        : "text-zinc-600 hover:bg-zinc-50"
                    }`}
                  >
                    <span className="text-base">{l.flag}</span>
                    <span>{l.label}</span>
                    {locale === l.code && (
                      <span className={`ml-auto text-xs ${isDark ? "text-blue-400" : "text-blue-600"}`}>✓</span>
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>

          <button
            onClick={() => setTheme(isDark ? "light" : "dark")}
            className={`flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
              isDark
                ? "border-zinc-700 bg-zinc-800/80 text-zinc-300 hover:bg-zinc-700"
                : "border-zinc-300 bg-zinc-100 text-zinc-700 hover:bg-zinc-200"
            }`}
          >
            {isDark ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
            <span className="hidden sm:inline">{isDark ? "Light" : "Dark"}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
