"use client";

import { useEffect, useState } from "react";

export type AppConfig = { outline: string | null; images: string | null; loaded: boolean };

export function useAppConfig(): AppConfig {
  const [config, setConfig] = useState<AppConfig>({ outline: null, images: null, loaded: false });
  useEffect(() => {
    fetch("/api/config")
      .then((r) => r.json())
      .then((c: Omit<AppConfig, "loaded">) => setConfig({ ...c, loaded: true }))
      .catch(() => setConfig((c) => ({ ...c, loaded: true })));
  }, []);
  return config;
}

export async function requestImage(prompt: string): Promise<string> {
  const res = await fetch("/api/media", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ kind: "image", prompt }),
  });
  const body = (await res.json().catch(() => ({}))) as { url?: string; error?: string };
  if (!res.ok || !body.url) throw new Error(body.error || "Image failed.");
  return body.url;
}
