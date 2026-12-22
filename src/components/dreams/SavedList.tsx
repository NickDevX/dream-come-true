"use client";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { useDreamPages } from "@/hooks/useDreams";
import { useSavedDreams } from "@/hooks/useSavedDreams";
import type { Dream } from "@/lib/dreams";
import { apiRoutes, routes } from "@/lib/routes";
import { useSession } from "@/lib/useAuthStore";
import { DreamResults } from "./DreamCard";
export function SavedList() {
  const session = useSession();
  const ids = useSavedDreams();
  const query = useDreamPages<Dream>(
    session ? apiRoutes.savedDreams : apiRoutes.dreams,
    !!session || !!ids?.length,
    session ? undefined : (ids ?? []),
  );
  if (session === undefined || (!session && ids === undefined))
    return <output>Завантажуємо збережені мрії…</output>;
  if (!session && ids === null)
    return <p role="alert">Сховище браузера недоступне.</p>;
  return (
    <>
      {!session && (
        <p className="mb-4 text-label">
          Після входу перенесемо збережені мрії з цього браузера у ваш акаунт.
        </p>
      )}
      {!session && !ids?.length ? (
        <p>Поки що список порожній. Натисніть сердечко на картці мрії.</p>
      ) : (
        <DreamResults query={query} saved />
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
