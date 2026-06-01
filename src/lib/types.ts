export type ApiState = "IDLE" | "LOADING" | "SUCCESS" | "ERROR";

export interface MinecraftPlayer {
  name: string;
  uuid?: string;
}

export interface MinecraftVersion {
  name: string;
  protocol?: number;
}

export interface MinecraftDescription {
  raw: string[];
  html?: string;
  text?: string;
}

export interface MinecraftData {
  online: boolean;
  ip: string;
  port: number;
  motd: MinecraftDescription;
  players: {
    online: number;
    max: number;
    list: MinecraftPlayer[];
  };
  version: string;
  software?: string;
  hostname: string;
  icon?: string;
}

export interface McsrvstatResponse {
  online: boolean;
  ip: string;
  port: number;
  debug?: Record<string, unknown>;
  motd: {
    raw: string[];
    html?: string[];
  };
  players: {
    online: number;
    max: number;
    uuid?: string[];
    list?: boolean;
  };
  version: string;
  hostname: string;
  software?: string;
  icon?: string;
}

export type Locale = "en" | "uz" | "ru";
export type Theme = "dark" | "light";

export const LOCALES: { code: Locale; label: string; flag: string }[] = [
  { code: "en", label: "English", flag: "🇺🇸" },
  { code: "uz", label: "O'zbekcha", flag: "🇺🇿" },
  { code: "ru", label: "Русский", flag: "🇷🇺" },
];

export function normalizeResponse(r: McsrvstatResponse): MinecraftData {
  const list: MinecraftPlayer[] = (r.players.uuid ?? []).map((uuid, i) => {
    const name = r.motd.raw[i] || `Player_${i}`;
    return { name, uuid };
  });
  const htmlText = r.motd.html?.join("<br/>") || "";
  const rawText = r.motd.raw.join("\n");

  return {
    online: r.online,
    ip: r.ip,
    port: r.port,
    motd: {
      raw: r.motd.raw,
      html: htmlText || undefined,
      text: rawText,
    },
    players: {
      online: r.players.online,
      max: r.players.max,
      list,
    },
    version: r.version,
    software: r.software,
    hostname: r.hostname,
  };
}
