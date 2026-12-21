"use client";
import { Heart } from "lucide-react";
import { useState } from "react";
import { toggleSavedDream, useSavedDreams } from "@/hooks/useSavedDreams";
import type { Dream } from "@/lib/dreams";

export function SaveDream({
  dream,
  compact = false,
}: {
  dream: Dream;
  compact?: boolean;
}) {
  const ids = useSavedDreams();
  const saved = ids?.includes(dream.id) ?? false;
  const [failed, setFailed] = useState(false);
  const label = saved ? "Видалити зі збережених" : "Зберегти";
  return (
    <div className={compact ? "absolute top-4 right-4" : "relative"}>
      <button
        type="button"
        aria-label={`${label} — ${dream.title}`}
        aria-pressed={saved}
        onClick={() => {
          try {
            toggleSavedDream(dream.id);
            setFailed(false);
          } catch {
            setFailed(true);
          }
        }}
        className={`flex cursor-pointer items-center justify-center gap-2 rounded-full bg-white font-bold text-base transition-colors hover:text-berry focus-visible:ring-2 focus-visible:ring-honey aria-pressed:text-berry ${compact ? "size-12" : "min-h-[54px] border border-pine px-6"}`}
      >
        <Heart
          size={20}
          aria-hidden="true"
          fill={saved ? "currentColor" : "none"}
        />
        {!compact && (saved ? "Збережено" : label)}
      </button>
      {failed && (
        <p
          role="alert"
          className="absolute top-full right-0 z-10 mt-2 w-52 rounded-xl bg-white p-3 text-berry text-sm shadow"
        >
          Не вдалося змінити список. Перевірте доступ до сховища браузера.
        </p>
      )}
    </div>
  );
}
