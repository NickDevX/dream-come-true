"use client";
import { useSyncExternalStore } from "react";
import { ApiError } from "@/lib/apiClient";
import { saveDream } from "@/lib/dreams";

const key = "dream-come-true:saved:v1";
const changed = "saved-dreams-changed";

function subscribe(update: () => void) {
  function onStorage(event: StorageEvent) {
    if (event.key === key || event.key === null) update();
  }
  window.addEventListener("storage", onStorage);
  window.addEventListener(changed, update);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(changed, update);
  };
}

function snapshot() {
  try {
    return localStorage.getItem(key) ?? "[]";
  } catch {
    return null;
  }
}

function parseIds(raw: string) {
  try {
    const value: unknown = JSON.parse(raw);
    if (Array.isArray(value))
      return value.filter(
        (id): id is string =>
          typeof id === "string" &&
          /^[1-9]\d*$/.test(id) &&
          Number.isSafeInteger(Number(id)),
      );
  } catch {
    // Ignore damaged local data so the next save can repair it.
  }
  return [];
}

export function useSavedDreams() {
  const raw = useSyncExternalStore(subscribe, snapshot, () => undefined);
  return raw == null ? raw : parseIds(raw);
}

export function toggleSavedDream(id: string) {
  const ids = new Set(parseIds(localStorage.getItem(key) ?? "[]"));
  if (ids.has(id)) ids.delete(id);
  else ids.add(id);
  localStorage.setItem(key, JSON.stringify([...ids]));
  window.dispatchEvent(new Event(changed));
}

export async function syncSavedDreams(signal: AbortSignal) {
  let transferred = false,
    failed = false;
  const raw = snapshot();
  for (const id of parseIds(raw ?? "[]")) {
    if (signal.aborted) break;
    try {
      await saveDream(Number(id), true);
      transferred = true;
    } catch (error) {
      if (!(error instanceof ApiError && error.status === 404)) {
        failed = true;
        continue;
      }
    }
    if (signal.aborted) break;
    const current = parseIds(localStorage.getItem(key) ?? "[]");
    localStorage.setItem(
      key,
      JSON.stringify(current.filter((item) => item !== id)),
    );
    window.dispatchEvent(new Event(changed));
  }
  return { changed: transferred, failed };
}
