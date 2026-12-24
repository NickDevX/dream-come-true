"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Check, Copy } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AccountPreview } from "@/components/account/AccountPreview";
import { DreamPhoto } from "@/components/dreams/DreamCard";
import { Button, buttonVariants } from "@/components/ui/button";
import { useDreamPages } from "@/hooks/useDreams";
import { ApiError, apiClient } from "@/lib/apiClient";
import {
  money,
  type Reservation,
  type ReservationDelivery,
  reservationError,
  reservationStatuses,
} from "@/lib/dreams";
import { apiRoutes, routes } from "@/lib/routes";
import { useAuthStore } from "@/lib/useAuthStore";

const dateFormat = new Intl.DateTimeFormat("uk-UA", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Europe/Kyiv",
});

const statusClasses: Record<Reservation["status"], string> = {
  active: "bg-honey/30 text-pine",
  completed: "bg-pine/10 text-pine",
  cancelled: "bg-ivory text-pine/70",
};

function CopyButton({ value, label }: { value: string; label: string }) {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  async function handleCopy() {
    try {
      if (!navigator.clipboard?.writeText) return;
      await navigator.clipboard.writeText(value);
      setCopied(true);
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard API may be unavailable or denied.
    }
  }

  return (
    <button
      type="button"
      onClick={() => void handleCopy()}
      aria-label={copied ? "Скопійовано" : label}
      className="ml-2 inline-flex cursor-pointer items-center gap-1 rounded-full bg-white px-2.5 py-0.5 align-middle font-normal text-caption text-pine transition hover:bg-honey/20"
    >
      {copied ? (
        <>
          <Check className="size-3.5" aria-hidden="true" />
          <span>Скопійовано</span>
        </>
      ) : (
        <Copy className="size-3.5" aria-hidden="true" />
      )}
    </button>
  );
}

function DeliveryDetails({ reservationId }: { reservationId: number }) {
  const generation = useAuthStore((state) => state.generation);
  const client = useQueryClient();
  const invalidatedRef = useRef<string | null>(null);
  const { data, isPending, isError, error, refetch } =
    useQuery<ReservationDelivery>({
      queryKey: ["dreams", "reservation-delivery", generation, reservationId],
      gcTime: 0,
      staleTime: 0,
      retry: false,
      queryFn: ({ signal }) =>
        apiClient<ReservationDelivery>(
          apiRoutes.reservation(reservationId, "delivery"),
          { signal, cache: "no-store" },
        ),
    });

  useEffect(() => {
    if (
      isError &&
      error instanceof ApiError &&
      (error.status === 403 || error.status === 404)
    ) {
      const key = `${reservationId}:${error.status}`;
      if (invalidatedRef.current !== key) {
        invalidatedRef.current = key;
        void client.invalidateQueries({ queryKey: ["dreams"] });
      }
    } else if (!isError) {
      invalidatedRef.current = null;
    }
  }, [client, error, isError, reservationId]);

  if (isPending) {
    return (
      <output className="mt-space-xs block rounded-2xl bg-ivory p-4 text-caption sm:col-span-2">
        Завантажуємо дані доставки…
      </output>
    );
  }
  if (isError) {
    return (
      <p
        role="alert"
        className="mt-space-xs rounded-2xl bg-ivory p-4 text-berry sm:col-span-2"
      >
        {reservationError(error)}{" "}
        <Button variant="link" onClick={() => void refetch()}>
          Повторити
        </Button>
      </p>
    );
  }
  const fullName = [data.first_name, data.last_name].filter(Boolean).join(" ");
  return (
    <dl className="mt-space-xs grid gap-2 rounded-2xl bg-ivory p-4 text-label sm:col-span-2">
      {fullName && (
        <div>
          <dt className="inline font-normal text-pine/70">Отримувач: </dt>
          <dd className="inline font-bold">{fullName}</dd>
        </div>
      )}
      {data.phone && (
        <div>
          <dt className="inline font-normal text-pine/70">Телефон: </dt>
          <dd className="inline font-bold">
            <a className="underline" href={`tel:${data.phone}`}>
              {data.phone}
            </a>
            <CopyButton value={data.phone} label="Скопіювати телефон" />
          </dd>
        </div>
      )}
      {data.nova_post_branch_name && (
        <div>
          <dt className="inline font-normal text-pine/70">Нова пошта: </dt>
          <dd className="inline font-bold">
            {data.nova_post_branch_name}
            <CopyButton
              value={data.nova_post_branch_name}
              label="Скопіювати відділення Нової пошти"
            />
          </dd>
        </div>
      )}
    </dl>
  );
}

export function MyHelp() {
  const query = useDreamPages<Reservation>(apiRoutes.reservations);
  const client = useQueryClient();
  const searchParams = useSearchParams();
  const param = searchParams.get("reservation");
  const initialId =
    param && /^[1-9]\d*$/.test(param) && Number.isSafeInteger(Number(param))
      ? Number(param)
      : null;
  const [openDelivery, setOpenDelivery] = useState<number | null>(initialId);

  useEffect(() => {
    setOpenDelivery(initialId);
  }, [initialId]);

  const cancel = useMutation({
    mutationFn: (id: number) =>
      apiClient<Reservation>(apiRoutes.reservation(id, "cancel"), {
        method: "POST",
      }),
    onSuccess: (_, id) => {
      if (openDelivery === id) setOpenDelivery(null);
      return client.invalidateQueries({ queryKey: ["dreams"] });
    },
    onError: (error) => {
      if (
        error instanceof ApiError &&
        (error.status === 400 || error.status === 404)
      ) {
        void client.invalidateQueries({ queryKey: ["dreams"] });
      }
    },
  });

  const items = query.data?.pages.flatMap((page) => page.results);

  if (query.isPending) {
    return (
      <section>
        <h1 className="text-h2 tracking-tight sm:text-h1">Моя допомога</h1>
        <output
          aria-label="Завантажуємо історію допомоги"
          className="mt-space-sm block space-y-space-xs"
        >
          {[1, 2].map((n) => (
            <div
              key={n}
              className="h-44 animate-pulse rounded-3xl bg-white p-space-sm"
            />
          ))}
        </output>
      </section>
    );
  }

  if (!query.isError && items?.length === 0) {
    return (
      <AccountPreview
        title="Моя допомога"
        description="Тут з’являться мрії, які ви допомагаєте здійснити. Оберіть історію, щоб дізнатися, який подарунок потрібен людині."
        isStatic={false}
      >
        <Link href={routes.catalog} className={buttonVariants()}>
          Обрати мрію
        </Link>
        <Link
          href={routes.howItWorks}
          className={buttonVariants({ variant: "outline" })}
        >
          Як це працює
        </Link>
      </AccountPreview>
    );
  }

  return (
    <section>
      <div className="flex flex-wrap items-center justify-between gap-5">
        <h1 className="text-h2 tracking-tight sm:text-h1">Моя допомога</h1>
        <Link href={routes.catalog} className={buttonVariants()}>
          Обрати мрію
        </Link>
      </div>
      <p className="my-space-sm">
        Історія мрій, які ви зарезервували для здійснення. Дані доставки
        доступні лише під час активного резервування.
      </p>
      {query.isError && (
        <p role="alert">
          {reservationError(query.error)}{" "}
          <Button variant="link" onClick={() => query.refetch()}>
            Повторити
          </Button>
        </p>
      )}
      {cancel.isError && <p role="alert">{reservationError(cancel.error)}</p>}
      <ul className="my-space-sm space-y-space-xs">
        {items?.map((item) => {
          const isActive = item.status === "active";
          const deliveryOpen = isActive && openDelivery === item.id;
          return (
            <li
              key={item.id}
              className="grid items-start gap-space-xs rounded-3xl bg-white p-space-sm sm:grid-cols-[130px_minmax(0,1fr)]"
            >
              <DreamPhoto
                src={item.dream_image}
                className="h-28 w-32 rounded-2xl"
              />
              <div className="min-w-0 break-words">
                <h2 className="text-h3">{item.dream_title || "Без назви"}</h2>
                {item.dream_budget && (
                  <p className="my-2">{money(item.dream_budget)}</p>
                )}
                <p className="mb-2 text-caption text-pine/70">
                  {item.completed_at ? (
                    <>
                      Здійснено{" "}
                      <time dateTime={item.completed_at}>
                        {dateFormat.format(new Date(item.completed_at))}
                      </time>{" "}
                      (Київ)
                    </>
                  ) : item.cancelled_at ? (
                    <>
                      Скасовано{" "}
                      <time dateTime={item.cancelled_at}>
                        {dateFormat.format(new Date(item.cancelled_at))}
                      </time>{" "}
                      (Київ)
                    </>
                  ) : (
                    <>
                      Зарезервовано{" "}
                      <time dateTime={item.created_at}>
                        {dateFormat.format(new Date(item.created_at))}
                      </time>{" "}
                      (Київ)
                    </>
                  )}
                </p>
                <span
                  className={`inline-flex rounded-full px-4 py-2 text-label ${statusClasses[item.status]}`}
                >
                  {reservationStatuses[item.status]}
                </span>
              </div>
              {isActive && (
                <div className="mt-space-xs flex flex-wrap items-center gap-space-xs sm:col-span-2">
                  <Button
                    type="button"
                    variant="secondary"
                    className="h-11 min-w-0 px-5 py-2"
                    aria-expanded={deliveryOpen}
                    onClick={() =>
                      setOpenDelivery(deliveryOpen ? null : item.id)
                    }
                  >
                    {deliveryOpen ? "Сховати доставку" : "Дані доставки"}
                  </Button>
                  {/^https?:\/\//i.test(item.product_url) && (
                    <a
                      href={item.product_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={buttonVariants({
                        variant: "outline",
                        className: "h-11 min-w-0 px-5 py-2",
                      })}
                    >
                      Переглянути товар →
                    </a>
                  )}
                  <Button
                    type="button"
                    variant="default"
                    className="h-11 min-w-0 px-5 py-2"
                    disabled={cancel.isPending}
                    onClick={() => {
                      if (
                        window.confirm(
                          `Скасувати резервування мрії «${item.dream_title || "Без назви"}»?`,
                        )
                      ) {
                        cancel.mutate(item.id);
                      }
                    }}
                  >
                    {cancel.isPending && cancel.variables === item.id
                      ? "Скасовуємо…"
                      : "Скасувати"}
                  </Button>
                </div>
              )}
              {deliveryOpen && <DeliveryDetails reservationId={item.id} />}
            </li>
          );
        })}
      </ul>
      {query.hasNextPage && (
        <Button
          variant="secondary"
          disabled={query.isFetching}
          onClick={() => query.fetchNextPage()}
        >
          Показати ще
        </Button>
      )}
    </section>
  );
}
