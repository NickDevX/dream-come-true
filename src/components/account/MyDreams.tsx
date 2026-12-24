"use client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useState } from "react";
import { DreamPhoto } from "@/components/dreams/DreamCard";
import { FundraisingProgress } from "@/components/dreams/FundraisingProgress";
import { Button, buttonVariants } from "@/components/ui/button";
import { useDreamPages } from "@/hooks/useDreams";
import { apiClient } from "@/lib/apiClient";
import {
  type CancellationRequest,
  cancellationRequestStatuses,
  dreamError,
  fulfillDream,
  type MyDream,
  money,
  requestDreamCancellation,
  statuses,
} from "@/lib/dreams";
import { apiRoutes, routes } from "@/lib/routes";

const dateFormat = new Intl.DateTimeFormat("uk-UA", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Europe/Kyiv",
});
const requestStatusClasses: Record<CancellationRequest["status"], string> = {
  pending: "bg-honey/30 text-pine",
  approved: "bg-pine/10 text-pine",
  rejected: "bg-berry/10 text-berry",
  resolved: "bg-ivory text-pine/70",
};
export function MyDreams() {
  const query = useDreamPages<MyDream>(apiRoutes.myDreams);
  const requestsQuery = useDreamPages<CancellationRequest>(
    apiRoutes.cancellationRequests,
  );
  const client = useQueryClient();
  const [cancelDreamId, setCancelDreamId] = useState<number | null>(null);
  const [reason, setReason] = useState("");
  const [reasonError, setReasonError] = useState("");
  const remove = useMutation({
    mutationFn: (id: number) =>
      apiClient<void>(apiRoutes.dream(id), { method: "DELETE" }),
    onSuccess: () => client.invalidateQueries({ queryKey: ["dreams"] }),
  });
  const fulfill = useMutation({
    mutationFn: (id: number) => fulfillDream(id),
    onSuccess: () => client.invalidateQueries({ queryKey: ["dreams"] }),
  });
  const cancelRequest = useMutation({
    mutationFn: ({ id, reason }: { id: number; reason: string }) =>
      requestDreamCancellation(id, reason),
    onSuccess: () => {
      setCancelDreamId(null);
      setReason("");
      setReasonError("");
      return client.invalidateQueries({ queryKey: ["dreams"] });
    },
  });
  const items = query.data?.pages.flatMap((page) => page.results);
  const cancellationRequests =
    requestsQuery.data?.pages.flatMap((page) => page.results) ?? [];
  const pendingDreamIds = new Set(
    cancellationRequests
      .filter((req) => req.status === "pending")
      .map((req) => req.dream_id),
  );
  return (
    <section>
      <div className="flex flex-wrap items-center justify-between gap-5">
        <h1 className="text-h2 tracking-tight sm:text-h1">Мої мрії</h1>
        <Link href={routes.submitDream} className={buttonVariants()}>
          + Додати мрію
        </Link>
      </div>
      <p className="my-space-sm">
        Можна опублікувати до трьох нових мрій на місяць. Чернетки й редагування
        не враховуються.
      </p>
      {query.isPending && <output>Завантажуємо мрії…</output>}
      {query.isError && (
        <p role="alert">
          {dreamError(query.error)}{" "}
          <Button variant="link" onClick={() => query.refetch()}>
            Повторити
          </Button>
        </p>
      )}
      {remove.isError && <p role="alert">{dreamError(remove.error)}</p>}
      {fulfill.isError && (
        <p role="alert" className="text-berry">
          {dreamError(fulfill.error)}
        </p>
      )}
      {items?.length === 0 && (
        <p>
          У вас ще немає мрій. Додайте першу, щоб зберегти чернетку або
          опублікувати її.
        </p>
      )}
      <ul className="my-space-sm space-y-space-xs">
        {items?.map((d) => (
          <li
            key={d.id}
            className="grid items-start gap-space-xs rounded-3xl bg-white p-space-sm sm:grid-cols-[130px_minmax(0,1fr)]"
          >
            <DreamPhoto src={d.image} className="h-28 w-32 rounded-2xl" />
            <div className="min-w-0 break-words">
              <h2 className="text-h3">{d.title || "Без назви"}</h2>
              {d.fundraising ? (
                <div className="my-3">
                  <FundraisingProgress jar={d.fundraising} />
                </div>
              ) : (
                d.budget && <p className="my-2">{money(d.budget)}</p>
              )}
              {d.status === "fulfilled" && d.fulfilled_at && (
                <p>
                  Здійснено{" "}
                  <time dateTime={d.fulfilled_at}>
                    {dateFormat.format(new Date(d.fulfilled_at))}
                  </time>{" "}
                  (Київ)
                </p>
              )}
              <span className="inline-flex rounded-full bg-honey/30 px-4 py-2 text-label">
                {d.status === "published" && d.fundraising?.is_completed
                  ? "Збір завершено"
                  : statuses[d.status]}
              </span>
            </div>
            <div className="mt-space-xs flex flex-wrap items-center gap-space-xs sm:col-span-2">
              {d.status === "published" && (
                <Link
                  className={buttonVariants({
                    variant: "secondary",
                    className: "h-11 min-w-0 px-5 py-2",
                  })}
                  href={routes.dream(d.id)}
                >
                  Переглянути
                </Link>
              )}
              {(d.status === "draft" || d.status === "published") && (
                <>
                  <Link
                    className={buttonVariants({
                      variant: "outline",
                      className: "h-11 min-w-0 px-5 py-2",
                    })}
                    href={routes.editDream(d.id)}
                  >
                    {d.status === "draft" ? "Продовжити" : "Редагувати"}
                  </Link>
                  <Button
                    variant="default"
                    className="h-11 min-w-0 px-5 py-2"
                    disabled={remove.isPending}
                    onClick={() => {
                      if (
                        window.confirm(
                          `Видалити мрію «${d.title || "Без назви"}»?`,
                        )
                      )
                        remove.mutate(d.id);
                    }}
                  >
                    Видалити
                  </Button>
                </>
              )}
              {d.status === "reserved" && (
                <>
                  {d.fulfillment_method === "delivery" && (
                    <Button
                      type="button"
                      variant="secondary"
                      className="h-11 min-w-0 px-5 py-2"
                      disabled={fulfill.isPending}
                      onClick={() => {
                        if (
                          window.confirm(
                            "Підтвердити отримання подарунка? Мрія отримає статус «Здійснено».",
                          )
                        ) {
                          fulfill.mutate(d.id);
                        }
                      }}
                    >
                      {fulfill.isPending && fulfill.variables === d.id
                        ? "Підтверджуємо…"
                        : "Подарунок отримано"}
                    </Button>
                  )}
                  {!pendingDreamIds.has(d.id) && (
                    <Button
                      type="button"
                      variant="outline"
                      className="h-11 min-w-0 px-5 py-2"
                      onClick={() => {
                        cancelRequest.reset();
                        setReason("");
                        setReasonError("");
                        setCancelDreamId(cancelDreamId === d.id ? null : d.id);
                      }}
                    >
                      Посилка не надійшла
                    </Button>
                  )}
                </>
              )}
            </div>
            {d.status === "reserved" && pendingDreamIds.has(d.id) && (
              <p className="rounded-2xl bg-ivory p-4 text-label sm:col-span-2">
                Звернення щодо скасування очікує розгляду модератора.
              </p>
            )}
            {d.status === "reserved" && cancelDreamId === d.id && (
              <form
                className="grid gap-3 rounded-2xl bg-ivory p-4 sm:col-span-2"
                onSubmit={(event) => {
                  event.preventDefault();
                  const trimmed = reason.trim();
                  if (trimmed.length < 10) {
                    setReasonError(
                      "Причина звернення повинна містити щонайменше 10 символів.",
                    );
                    return;
                  }
                  setReasonError("");
                  cancelRequest.mutate({ id: d.id, reason: trimmed });
                }}
              >
                <label htmlFor={`cancel-reason-${d.id}`}>
                  Опишіть причину звернення
                </label>
                <textarea
                  id={`cancel-reason-${d.id}`}
                  rows={3}
                  minLength={10}
                  maxLength={2000}
                  required
                  value={reason}
                  onChange={(event) => {
                    setReason(event.target.value);
                    if (reasonError) setReasonError("");
                  }}
                  className="w-full resize-y rounded-[14px] border border-pine bg-white p-3 font-normal"
                />
                {reasonError && (
                  <p role="alert" className="text-berry">
                    {reasonError}
                  </p>
                )}
                {cancelRequest.isError && (
                  <p role="alert" className="text-berry">
                    {dreamError(cancelRequest.error)}
                  </p>
                )}
                <div className="flex flex-wrap items-center gap-space-xs">
                  <Button
                    type="submit"
                    variant="default"
                    className="h-11 min-w-0 px-5 py-2"
                    disabled={cancelRequest.isPending}
                  >
                    {cancelRequest.isPending
                      ? "Надсилаємо…"
                      : "Надіслати звернення"}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    className="h-11 min-w-0 px-5 py-2"
                    onClick={() => {
                      cancelRequest.reset();
                      setCancelDreamId(null);
                      setReason("");
                      setReasonError("");
                    }}
                  >
                    Скасувати
                  </Button>
                </div>
              </form>
            )}
          </li>
        ))}
      </ul>
      {query.hasNextPage && (
        <Button
          disabled={query.isFetching}
          onClick={() => query.fetchNextPage()}
        >
          Показати ще
        </Button>
      )}
      {cancellationRequests.length > 0 && (
        <div className="mt-space-md space-y-space-xs">
          <h2 className="text-h3">Мої звернення щодо скасування</h2>
          <ul className="space-y-space-xs">
            {cancellationRequests.map((req) => (
              <li
                key={req.id}
                className="space-y-2 rounded-3xl bg-white p-space-sm"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-bold">{req.dream_title}</p>
                  <span
                    className={`inline-flex rounded-full px-4 py-1 text-label ${requestStatusClasses[req.status]}`}
                  >
                    {cancellationRequestStatuses[req.status]}
                  </span>
                </div>
                <p className="break-words">{req.reason}</p>
                {req.admin_comment && (
                  <p className="break-words">
                    <span className="font-bold">Коментар модератора: </span>
                    {req.admin_comment}
                  </p>
                )}
                <p className="text-label text-pine/70">
                  Створено:{" "}
                  <time dateTime={req.created_at}>
                    {dateFormat.format(new Date(req.created_at))}
                  </time>{" "}
                  (Київ)
                  {req.reviewed_at && (
                    <>
                      {" "}
                      · Розглянуто:{" "}
                      <time dateTime={req.reviewed_at}>
                        {dateFormat.format(new Date(req.reviewed_at))}
                      </time>{" "}
                      (Київ)
                    </>
                  )}
                </p>
              </li>
            ))}
          </ul>
          {requestsQuery.hasNextPage && (
            <Button
              disabled={requestsQuery.isFetching}
              onClick={() => requestsQuery.fetchNextPage()}
            >
              Показати ще
            </Button>
          )}
        </div>
      )}
    </section>
  );
}
