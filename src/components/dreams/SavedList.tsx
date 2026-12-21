"use client";
import Link from "next/link";
import type { ReactNode } from "react";
import { buttonVariants } from "@/components/ui/button";
import { useSavedDreams } from "@/hooks/useSavedDreams";
import { routes } from "@/lib/routes";

export function SavedList({
  cards,
}: {
  cards: { id: string; card: ReactNode }[];
}) {
  const ids = useSavedDreams();
  if (ids === undefined) return <output>Завантажуємо збережені мрії…</output>;
  if (ids === null)
    return (
      <p role="alert">
        Сховище браузера недоступне. Дозвольте збереження даних для цього сайту.
      </p>
    );
  const items = cards.filter(({ id }) => ids.includes(id));
  return (
    <>
      {items.length ? (
        <div className="grid gap-8 md:grid-cols-2">
          {items.map(({ id, card }) => (
            <div key={id} className="grid">
              {card}
            </div>
          ))}
        </div>
      ) : (
        <p>
          Поки що список порожній. Натисніть сердечко на картці мрії, щоб
          зберегти її тут.
        </p>
      )}
      <Link
        href={routes.catalog}
        className={buttonVariants({ className: "mt-8 px-6" })}
      >
        Переглянути мрії
      </Link>
    </>
  );
}
