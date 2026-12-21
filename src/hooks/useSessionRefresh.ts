"use client";

import { useEffect } from "react";
import { refreshSession } from "@/lib/apiClient";
import { getSession, useSession } from "@/lib/useAuthStore";

function refreshDelay(access: string) {
  try {
    const payload = access.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    const { exp } = JSON.parse(atob(payload));

    if (Number.isFinite(exp))
      return Math.max(30_000, exp * 1000 - Date.now() - 60_000);
  } catch {}
}

export function useSessionRefresh() {
  const session = useSession();

  useEffect(() => {
    if (session === undefined) {
      void refreshSession().catch(() => undefined);
      return;
    }
    if (!session) return;
    const delay = refreshDelay(session.access);
    if (delay === undefined) return;

    let cancelled = false;
    const refresh = async () => {
      if (getSession() !== session) return;
      try {
        await refreshSession();
      } catch {
        if (!cancelled && getSession() === session) {
          timer = setTimeout(refresh, 60_000);
        }
      }
    };

    let timer = setTimeout(refresh, delay);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [session]);
}
