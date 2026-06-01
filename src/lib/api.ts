"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { ApiState, MinecraftData, McsrvstatResponse } from "@/lib/types";

export type ServerType = "java" | "bedrock";

export function useServerStatus(
  hostname: string,
  port?: number,
  serverType: ServerType = "java"
): { apiState: ApiState; data: MinecraftData | null; error: string | null } {
  const [apiState, setApiState] = useState<ApiState>("IDLE");
  const [data, setData] = useState<MinecraftData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const normalizeResponse = (r: McsrvstatResponse): MinecraftData => {
    const list: Array<{ name: string; uuid?: string }> = (r.players.uuid ?? []).map((uuid, i) => ({
      name: r.motd.raw[i] || `Player_${i}`,
      uuid,
    }));
    return {
      online: true,
      ip: r.ip,
      port: r.port,
      motd: { raw: r.motd.raw, html: r.motd.html?.join("<br/>"), text: r.motd.raw.join("\n") },
      players: { online: r.players.online, max: r.players.max, list },
      version: r.version || "Unknown",
      software: r.software,
      hostname: r.hostname,
      icon: r.icon,
    };
  };

  const fetchData = useCallback(async () => {
    if (!hostname) return;
    try {
      setApiState("LOADING");
      setError(null);

      let url: string;
      if (serverType === "bedrock") {
        url = `https://api.mcsrvstat.us/3/bedrock/${hostname}${port ? `:${port}` : ""}`;
      } else {
        url = `https://api.mcsrvstat.us/3/${hostname}${port ? `:${port}` : ""}`;
      }

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 15000);
      const response = await fetch(url, {
        signal: controller.signal,
        headers: { Accept: "application/json" },
      });
      clearTimeout(timeoutId);

      if (!response.ok) throw new Error(`API responded with ${response.status}`);
      const payload: McsrvstatResponse = await response.json();

      if (payload.online === false) {
        setData({
          online: false,
          ip: payload.ip || hostname,
          port: payload.port,
          motd: { raw: [], html: "", text: "" },
          players: { online: 0, max: 0, list: [] },
          version: "Unknown",
          hostname,
          icon: payload.icon,
        });
        setApiState("SUCCESS");
        setError("Server is offline");
        return;
      }

      setData(normalizeResponse(payload));
      setApiState("SUCCESS");
    } catch (err) {
      setData(null);
      setError(err instanceof Error ? err.message : "Failed to fetch");
      setApiState("ERROR");
    }
  }, [hostname, port, serverType]);

  useEffect(() => {
    if (!hostname) { setApiState("IDLE"); return; }
    fetchData();
    intervalRef.current = setInterval(fetchData, 30000);
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [fetchData, hostname, port, serverType]);

  return { apiState, data, error };
}
