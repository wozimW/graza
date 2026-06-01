"use client";

import { useState, useEffect, useRef, useMemo } from "react";
import type { Theme, Locale, MinecraftPlayer, MinecraftData } from "@/lib/types";
import type { ServerType } from "@/lib/api";
import { t } from "@/lib/i18n";
import { useServerStatus } from "@/lib/api";
import { Monitor, Copy, Check, Globe, Sun, Moon } from "lucide-react";
import PortfolioBackground from "@/components/PortfolioBackground";
import NavBar from "@/components/NavBar";

function getLatencyColor(latency?: number): string {
  if (!latency) return "bg-zinc-500";
  if (latency < 50) return "bg-emerald-400";
  if (latency < 150) return "bg-yellow-400";
  return "bg-rose-500";
}

function latencyGlowClass(latency?: number): string {
  if (!latency) return "";
  if (latency < 50) return "shadow-emerald-400/60";
  if (latency < 150) return "shadow-yellow-400/60";
  return "shadow-rose-500/60";
}

function MotdConsole({ raw, html, theme }: { raw: string[]; html?: string; theme: Theme }) {
  const isDark = theme === "dark";
  const content = useMemo(() => {
    if (html) {
      return { __html: html.replace(/\n/g, "<br/>") };
    }
    return { __html: raw.join("<br/>") };
  }, [raw, html]);

  return (
    <div className={`rounded-xl border p-5 font-mono text-sm leading-relaxed backdrop-blur-md shadow-2xl ${
      isDark ? "border-zinc-700/60 bg-black/70 shadow-black/40" : "border-zinc-300/80 bg-white/80 shadow-zinc-300/40"
    }`}>
      <div className="flex items-center gap-2 mb-3 border-b border-zinc-700/30 pb-2">
        <span className="h-3 w-3 rounded-full bg-rose-500/80" />
        <span className="h-3 w-3 rounded-full bg-yellow-400/80" />
        <span className="h-3 w-3 rounded-full bg-emerald-400/80" />
        <span className={`ml-auto text-xs ${isDark ? "text-zinc-500" : "text-zinc-400"}`}>motd.log</span>
      </div>
      <div
        className={`whitespace-pre-wrap break-words ${isDark ? "text-zinc-200" : "text-zinc-800"}`}
        dangerouslySetInnerHTML={content}
      />
      <div className={`mt-3 flex items-center gap-2 ${isDark ? "text-zinc-600" : "text-zinc-400"}`}>
        <span className="inline-block h-2 w-3 bg-zinc-500 animate-pulse" />
        <span className="text-xs">_</span>
      </div>
    </div>
  );
}

function PlayerMatrix({
  players,
  locale,
  theme,
}: { players: MinecraftPlayer[]; locale: Locale; theme: Theme }) {
  const isDark = theme === "dark";
  if (!players.length) {
    return (
      <div className={`rounded-xl border p-5 text-center backdrop-blur-sm ${
        isDark ? "border-zinc-700/60 bg-black/40 text-zinc-500" : "border-zinc-300/80 bg-white/70 text-zinc-600"
      }`}>
        {t(locale, "players")}: 0
      </div>
    );
  }

  return (
    <div className={`rounded-xl border p-5 backdrop-blur-sm ${
      isDark ? "border-zinc-700/60 bg-black/50" : "border-zinc-300/80 bg-white/70"
    }`}>
      <div className="flex items-center justify-between mb-4">
        <span className={`text-xs uppercase tracking-widest ${isDark ? "text-zinc-400" : "text-zinc-500"}`}>
          {t(locale, "players")}
        </span>
        <span className={`text-xs font-mono ${isDark ? "text-zinc-400" : "text-zinc-500"}`}>{players.length}</span>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
        {players.map((p, i) => (
          <div
            key={p.uuid || i}
            className={`flex items-center gap-3 rounded-lg border p-2.5 transition-colors ${
              isDark
                ? "border-zinc-700/50 bg-black/40 hover:bg-zinc-800/50"
                : "border-zinc-200/80 bg-white/50 hover:bg-zinc-50"
            }`}
          >
            {p.uuid ? (
              <img
                src={`https://crafatar.com/avatars/${p.uuid}?size=40&overlay`}
                alt={p.name}
                width={40}
                height={40}
                className="rounded-md border shadow-lg"
                style={{ borderColor: isDark ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.08)" }}
                loading="lazy"
              />
            ) : (
              <div className={`flex h-10 w-10 items-center justify-center rounded-md border text-xs font-bold shadow-lg ${
                isDark ? "border-zinc-600/70 bg-zinc-800 text-zinc-400" : "border-zinc-300 bg-zinc-100 text-zinc-600"
              }`}>
                {p.name.charAt(0).toUpperCase()}
              </div>
            )}
            <div className="min-w-0">
              <p className={`truncate text-sm font-medium ${isDark ? "text-zinc-200" : "text-zinc-800"}`}>{p.name}</p>
              <p className={`truncate text-[10px] font-mono ${isDark ? "text-zinc-500" : "text-zinc-400"}`}>
                {p.uuid ? p.uuid.slice(0, 8) : t(locale, "unknown")}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function Page() {
  const [theme, setTheme] = useState<Theme>("dark");
  const [locale, setLocale] = useState<Locale>("uz");
  const [input, setInput] = useState("");
  const [hostname, setHostname] = useState("");
  const [port, setPort] = useState<number | undefined>();
  const [serverType, setServerType] = useState<ServerType>("java");
  const [searchCount, setSearchCount] = useState(0);
  const { apiState, data, error } = useServerStatus(hostname, port, serverType);
  const mouseRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      if (mouseRef.current) {
        mouseRef.current.x = (e.clientX / window.innerWidth) * 2 - 1;
        mouseRef.current.y = -(e.clientY / window.innerHeight) * 2 + 1;
      }
    };
    window.addEventListener("mousemove", onMove);
    return () => window.removeEventListener("mousemove", onMove);
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
  }, [theme]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed) return;
    const [host, portStr] = trimmed.split(":");
    setHostname(host);
    setSearchCount((c) => c + 1);
    if (portStr && !isNaN(Number(portStr))) {
      setPort(Number(portStr));
    } else {
      setPort(undefined);
    }
  };

  const serverOnline = apiState === "SUCCESS" && data?.online;
  const capacityPct = data ? Math.round((data.players.online / data.players.max) * 100) : 0;

  return (
    <>
      <div className="fixed inset-0 z-0">
        <PortfolioBackground theme={theme} mouseRef={mouseRef} />
      </div>
      <div className="relative z-10 flex h-full min-h-screen flex-col font-sans">
        <NavBar
          theme={theme}
          setTheme={setTheme}
          locale={locale}
          setLocale={setLocale}
        />
        <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 p-6">
          <form onSubmit={handleSubmit} className="flex flex-wrap gap-3">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={t(locale, "serverIp") + " (e.g. mc.hypixel.net)"}
              className={`flex-1 rounded-xl border px-4 py-3 text-sm backdrop-blur-md outline-none transition-colors ${
                theme === "dark"
                  ? "border-zinc-700 bg-black/60 text-zinc-200 placeholder-zinc-500 focus:border-indigo-500"
                  : "border-zinc-300 bg-white/70 text-zinc-800 placeholder-zinc-400 focus:border-indigo-400"
              }`}
            />
            <button
              type="button"
              onClick={() => setServerType(serverType === "java" ? "bedrock" : "java")}
              className={`rounded-xl border px-5 py-3 text-xs font-bold transition-all ${
                serverType === "java"
                  ? theme === "dark"
                    ? "border-indigo-500 bg-indigo-500/20 text-indigo-300 shadow-lg shadow-indigo-500/20"
                    : "border-indigo-400 bg-indigo-50 text-indigo-600 shadow-md"
                  : theme === "dark"
                  ? "border-emerald-500 bg-emerald-500/20 text-emerald-300 shadow-lg shadow-emerald-500/20"
                  : "border-emerald-400 bg-emerald-50 text-emerald-600 shadow-md"
              }`}
            >
              {serverType === "java" ? "☕" : "🟩"} {t(locale, serverType)}
            </button>
            <button
              type="submit"
              className={`rounded-xl border px-8 py-3 text-sm font-bold transition-all ${
                theme === "dark"
                  ? "border-indigo-500 bg-indigo-500/20 text-indigo-300 hover:bg-indigo-500/30 hover:shadow-lg hover:shadow-indigo-500/20"
                  : "border-indigo-400 bg-indigo-50 text-indigo-600 hover:bg-indigo-100 hover:shadow-md"
              }`}
            >
              {t(locale, "search")}
            </button>
          </form>

          {apiState === "LOADING" && (
            <div className="mx-auto flex h-32 items-center justify-center">
              <div className="flex flex-col items-center gap-3">
                <div className="h-8 w-8 animate-spin rounded-full border-2 border-zinc-700 border-t-zinc-100" />
                <span className="text-sm text-zinc-400">{t(locale, "loading")}</span>
              </div>
            </div>
          )}

          {apiState === "SUCCESS" && data && (
            <>
              <section className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
                <div className="col-span-1 md:col-span-2 lg:col-span-3">
                  <TerminalHeader data={data} locale={locale} online={!!serverOnline} theme={theme} />
                </div>
                <div className="flex flex-col gap-4">
                  <StatusCard
                    theme={theme}
                    online={data.online}
                    latency={undefined}
                    locale={locale}
                  />
                </div>
              </section>

              <section className="grid grid-cols-1 gap-4 lg:grid-cols-3">
                <div className="lg:col-span-2">
                  <MotdConsole raw={data.motd.raw} html={data.motd.html} theme={theme} />
                </div>
                <div>
                  <PlayerMatrix players={data.players.list} locale={locale} theme={theme} />
                  <CapacityBar
                    online={data.players.online}
                    max={data.players.max}
                    pct={capacityPct}
                    theme={theme}
                    locale={locale}
                  />
                </div>
              </section>
            </>
          )}

          {apiState === "ERROR" && (
            <div className="mx-auto flex h-32 items-center justify-center">
              <div className="rounded-xl border border-rose-500/50 bg-rose-500/10 px-6 py-4 text-center backdrop-blur-sm">
                <p className="text-sm font-medium text-rose-300">
                  {t(locale, "error")}: {error || t(locale, "serverOffline")}
                </p>
                <p className="mt-1 text-xs text-zinc-400">
                  {hostname || "No server specified"}
                </p>
              </div>
            </div>
          )}

          {apiState === "IDLE" && !data && (
            <div className="mx-auto flex h-32 items-center justify-center">
              <span className="text-sm text-zinc-500">
                {t(locale, "serverIp")}: {hostname || t(locale, "loading")}
              </span>
            </div>
          )}

          {searchCount > 0 && (
            <div className={`mx-auto flex items-center justify-center gap-2 rounded-full border px-5 py-2.5 text-xs backdrop-blur-md ${
              theme === "dark"
                ? "border-zinc-700/60 bg-black/50 text-zinc-400"
                : "border-zinc-300/80 bg-white/70 text-zinc-600"
            }`}>
              <span className="h-2 w-2 animate-pulse rounded-full bg-indigo-400 shadow-lg shadow-indigo-400/40" />
              <span className="font-medium">
                {t(locale, "serversChecked")}: <span className="font-bold text-indigo-400">{searchCount}</span>
              </span>
            </div>
          )}
        </main>
      </div>
    </>
  );
}

function TerminalHeader({
  data,
  locale,
  online,
  theme,
}: {
  data: MinecraftData;
  locale: Locale;
  online: boolean;
  theme: Theme;
}) {
  const isDark = theme === "dark";
  const [copied, setCopied] = useState(false);
  const handleCopy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {}
  };

  return (
    <div className={`rounded-xl border p-5 backdrop-blur-md shadow-2xl ${
      isDark ? "border-zinc-700/60 bg-black/60 shadow-black/40" : "border-zinc-300/80 bg-white/70 shadow-zinc-300/40"
    }`}>
      <div className="flex flex-wrap items-center gap-4">
        {data.icon ? (
          <div className={`relative h-12 w-12 rounded-xl border-2 shadow-xl ${
            isDark ? "border-indigo-500/40 shadow-indigo-500/20" : "border-indigo-400/40 shadow-indigo-400/20"
          }`}>
            <img
              src={data.icon}
              alt="Server icon"
              className="h-full w-full rounded-lg object-cover"
              width={48}
              height={48}
            />
            <div className={`absolute -bottom-1 -right-1 rounded-md border p-0.5 ${
              isDark ? "border-black bg-zinc-900" : "border-white bg-zinc-100"
            }`}>
              <span className="text-[8px]">🖼</span>
            </div>
          </div>
        ) : (
          <div className={`flex h-12 w-12 items-center justify-center rounded-xl border-2 border-dashed ${
            isDark ? "border-zinc-700 text-zinc-500" : "border-zinc-300 text-zinc-400"
          }`}>
            <Monitor className="h-5 w-5" />
          </div>
        )}

        <div className="flex items-center gap-2.5">
          <span
            className={`h-2.5 w-2.5 rounded-full shadow-lg ${online ? "bg-emerald-400" : "bg-rose-500"}`}
            style={{ boxShadow: online ? "0 0 14px rgba(52,211,153,0.8)" : "0 0 14px rgba(244,63,94,0.8)" }}
          />
          <span className={`text-sm font-bold tracking-wide ${isDark ? "text-zinc-200" : "text-zinc-800"}`}>
            {online ? t(locale, "onlineLabel") : t(locale, "offlineLabel")}
          </span>
        </div>

        <span className="hidden sm:inline-block h-5 w-px bg-zinc-700/50" />

        <div className="flex items-center gap-2">
          <span className={`text-[10px] uppercase tracking-wider ${isDark ? "text-zinc-500" : "text-zinc-400"}`}>
            {t(locale, "serverIp")}:
          </span>
          <button
            onClick={() => handleCopy(data.ip)}
            className={`group flex items-center gap-1.5 rounded-lg border px-2.5 py-1 font-mono text-xs transition-all ${
              isDark
                ? "border-zinc-700 bg-zinc-800/60 text-zinc-300 hover:border-indigo-500/50 hover:bg-zinc-800"
                : "border-zinc-200 bg-zinc-50 text-zinc-700 hover:border-indigo-400/50 hover:bg-zinc-100"
            }`}
          >
            <span className="max-w-[120px] truncate">{data.ip}</span>
            {data.port !== 25565 && (
              <span className={`rounded px-1 py-0.5 font-bold ${
                isDark ? "bg-zinc-700 text-zinc-300" : "bg-zinc-200 text-zinc-600"
              }`}>
                :{data.port}
              </span>
            )}
            <span className="text-zinc-500 transition-colors group-hover:text-indigo-400">
              {copied ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
            </span>
          </button>
        </div>

        {data.software && (
          <>
            <span className="hidden sm:inline-block h-5 w-px bg-zinc-700/50" />
            <div className="hidden sm:flex items-center gap-1.5">
              <span className={`text-[10px] uppercase tracking-wider ${isDark ? "text-zinc-500" : "text-zinc-400"}`}>SW:</span>
              <span className={`rounded-md border px-2 py-0.5 font-mono text-[10px] font-bold ${
                isDark ? "border-zinc-700 bg-zinc-800 text-indigo-300" : "border-zinc-200 bg-indigo-50 text-indigo-600"
              }`}>
                {data.software}
              </span>
            </div>
          </>
        )}

        {data.version !== "Unknown" && (
          <>
            <span className="hidden md:inline-block h-5 w-px bg-zinc-700/50" />
            <div className="hidden md:flex items-center gap-1.5">
              <span className={`text-[10px] uppercase tracking-wider ${isDark ? "text-zinc-500" : "text-zinc-400"}`}>
                {t(locale, "version")}:
              </span>
              <span className={`rounded-md border px-2 py-0.5 font-mono text-[10px] font-bold ${
                isDark ? "border-zinc-700 bg-zinc-800 text-zinc-300" : "border-zinc-200 bg-zinc-50 text-zinc-600"
              }`}>
                {data.version}
              </span>
            </div>
          </>
        )}
      </div>

      {data.hostname && data.hostname !== data.ip && (
        <div className={`mt-3 flex items-center gap-2 rounded-lg border px-3 py-1.5 ${
          isDark ? "border-zinc-800 bg-zinc-900/40" : "border-zinc-200 bg-zinc-50"
        }`}>
          <Globe className={`h-3 w-3 ${isDark ? "text-zinc-500" : "text-zinc-400"}`} />
          <span className={`text-[10px] ${isDark ? "text-zinc-500" : "text-zinc-400"}`}>Hostname:</span>
          <span className={`truncate font-mono text-[10px] ${isDark ? "text-zinc-300" : "text-zinc-600"}`}>
            {data.hostname}
          </span>
        </div>
      )}
    </div>
  );
}

function StatusCard({
  online,
  latency,
  locale,
  theme,
}: {
  online: boolean;
  latency?: number;
  locale: Locale;
  theme: Theme;
}) {
  const isDark = theme === "dark";
  return (
    <div className={`rounded-xl border p-5 backdrop-blur-md shadow-2xl ${
      isDark ? "border-zinc-700/60 bg-black/60 shadow-black/40" : "border-zinc-300/80 bg-white/70 shadow-zinc-300/40"
    }`}>
      <div className="flex flex-col items-center gap-3">
        <span className={`text-xs uppercase tracking-widest ${isDark ? "text-zinc-400" : "text-zinc-500"}`}>
          {t(locale, "status")}
        </span>
        <div className={`flex items-center gap-2 rounded-lg px-3 py-1.5 ${
          online ? (isDark ? "bg-emerald-500/15" : "bg-emerald-50") : (isDark ? "bg-rose-500/15" : "bg-rose-50")
        }`}>
          <span className={`h-2.5 w-2.5 rounded-full shadow-lg ${online ? "bg-emerald-400" : "bg-rose-500"}`} />
          <span className={`text-sm font-semibold ${online ? (isDark ? "text-emerald-300" : "text-emerald-600") : (isDark ? "text-rose-300" : "text-rose-600")}`}>
            {online ? t(locale, "onlineLabel") : t(locale, "offlineLabel")}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span className={`h-2 w-2 rounded-full shadow-md ${getLatencyColor(latency)} ${latencyGlowClass(latency)}`} />
          <span className={`text-xs font-mono ${isDark ? "text-zinc-400" : "text-zinc-600"}`}>
            {t(locale, "latency")}: {latency ? `${latency}ms` : "—"}
          </span>
        </div>
      </div>
    </div>
  );
}

function CapacityBar({
  online,
  max,
  pct,
  locale,
  theme,
}: {
  online: number;
  max: number;
  pct: number;
  locale: Locale;
  theme: Theme;
}) {
  const isDark = theme === "dark";
  return (
    <div className={`mt-4 rounded-xl border p-4 backdrop-blur-md ${isDark ? "border-zinc-700/60 bg-black/50" : "border-zinc-300/80 bg-white/70"}`}>
      <div className="flex items-center justify-between mb-2">
        <span className={`text-xs uppercase tracking-widest ${isDark ? "text-zinc-400" : "text-zinc-500"}`}>
          {t(locale, "capacity")}
        </span>
        <span className={`font-mono text-xs ${isDark ? "text-zinc-400" : "text-zinc-600"}`}>
          {online} / {max}
        </span>
      </div>
      <div className={`h-2 w-full rounded-full overflow-hidden ${isDark ? "bg-zinc-800" : "bg-zinc-200"}`}>
        <div
          className="h-full rounded-full bg-emerald-500 transition-all duration-700 ease-out"
          style={{ width: `${Math.min(pct, 100)}%` }}
        />
      </div>
      <div className="mt-1 flex justify-end">
        <span className={`text-[10px] font-mono ${isDark ? "text-zinc-500" : "text-zinc-400"}`}>{pct}%</span>
      </div>
    </div>
  );
}
