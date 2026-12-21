"use client";
import { useSyncExternalStore } from "react";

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
      return value.filter((id): id is string => typeof id === "string");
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
