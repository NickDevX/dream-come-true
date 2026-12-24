"use client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { Suspense } from "react";
import { DreamPhoto } from "@/components/dreams/DreamCard";
import { FundraisingProgress } from "@/components/dreams/FundraisingProgress";
import { SaveDream } from "@/components/dreams/SaveDream";
import { Button, buttonVariants } from "@/components/ui/button";
import { useDream } from "@/hooks/useDreams";
import { ApiError } from "@/lib/apiClient";
import {
  type Detail,
  dreamError,
  money,
  person,
  reserveDream,
} from "@/lib/dreams";
import { apiRoutes, routes } from "@/lib/routes";
import { useSession } from "@/lib/useAuthStore";

function DreamDetails() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const client = useQueryClient();
  const session = useSession();
  const valid = /^[1-9]\d*$/.test(id) && Number.isSafeInteger(Number(id));
  const {
    data: d,
    error,
    refetch,
  } = useDream<Detail>(valid ? apiRoutes.dream(Number(id)) : "");
  const reserve = useMutation({
    mutationFn: (dreamId: number) => reserveDream(dreamId),
    onSuccess: async (reservation) => {
      await client.invalidateQueries({ queryKey: ["dreams"] });
      router.push(`${routes.help}?reservation=${reservation.id}`);
    },
    onError: (err) => {
      if (err instanceof ApiError && err.status === 404) {
        void client.invalidateQueries({ queryKey: ["dreams"] });
      }
    },
  });
  if (!valid) return <p>Мрію не знайдено.</p>;
  if (error && (!d || (error instanceof ApiError && error.status === 404)))
    return (
      <p role="alert">
        {dreamError(error)}{" "}
        <button type="button" className="underline" onClick={() => refetch()}>
          Повторити
        </button>
      </p>
    );

  if (!d) return <output>Завантажуємо мрію…</output>;

  const mono = d.fulfillment_method === "monobank";
  const url = mono ? d.monobank_url : d.product_url;
  return (
    <article className="mt-8 grid items-center gap-8 rounded-[32px] bg-white p-5 sm:p-10 lg:grid-cols-2">
      <DreamPhoto src={d.image} className="aspect-[4/3] rounded-3xl" />
      <div className="grid min-w-0 justify-items-start gap-6 [overflow-wrap:anywhere]">
        <p className="text-berry text-label">{person(d)}</p>
        <h1 className="text-h2 sm:text-h1">{d.title}</h1>
        <p className="whitespace-pre-line">{d.description}</p>
        {error && (
          <p role="alert">
            Не вдалося оновити дані мрії.{" "}
            <button
              className="underline"
              type="button"
              onClick={() => refetch()}
            >
              Повторити
            </button>
          </p>
        )}
        {d.fundraising ? (
          <FundraisingProgress jar={d.fundraising} />
        ) : (
          <strong className="text-h3">
            {money(d.budget)} · {mono ? "Дані збору недоступні" : "Подарунок"}
          </strong>
        )}
        <div className="flex flex-wrap items-center gap-4">
          {(!mono ||
            (d.fundraising?.is_active &&
              !d.fundraising.is_completed &&
              !d.fundraising.is_closed)) &&
            /^https?:\/\//i.test(url) && (
              <a
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                className={buttonVariants()}
              >
                {mono ? "Перейти до банки" : "Переглянути товар"} →
              </a>
            )}
          {!mono &&
            d.status === "published" &&
            (session === null ? (
              <Link
                href={routes.signin}
                className={buttonVariants({ variant: "secondary" })}
              >
                Зарезервувати мрію
              </Link>
            ) : session ? (
              <Button
                type="button"
                variant="secondary"
                disabled={reserve.isPending}
                onClick={() => {
                  if (
                    window.confirm(
                      "Зарезервувати цю мрію? Після резервування ви отримаєте дані для доставки в розділі «Моя допомога».",
                    )
                  ) {
                    reserve.mutate(d.id);
                  }
                }}
              >
                {reserve.isPending ? "Резервуємо…" : "Зарезервувати мрію"}
              </Button>
            ) : null)}
          <SaveDream dream={d} />
        </div>
        {reserve.isError && (
          <p role="alert" className="text-berry">
            {dreamError(reserve.error)}
          </p>
        )}
      </div>
    </article>
  );
}
export default function DreamPage() {
  return (
    <main className="page-container section-y">
      <Link href={routes.catalog} className="font-bold hover:underline">
        ← Усі мрії
      </Link>

      <Suspense fallback={<output>Завантажуємо мрію…</output>}>
        <DreamDetails />
      </Suspense>
    </main>
  );
}
