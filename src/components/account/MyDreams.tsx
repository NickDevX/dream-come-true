"use client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { DreamPhoto } from "@/components/dreams/DreamCard";
import { Button, buttonVariants } from "@/components/ui/button";
import { useDreamPages } from "@/hooks/useDreams";
import { apiClient } from "@/lib/apiClient";
import { dreamError, type MyDream, money, statuses } from "@/lib/dreams";
import { apiRoutes, routes } from "@/lib/routes";

const dateFormat = new Intl.DateTimeFormat("uk-UA", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Europe/Kyiv",
});
export function MyDreams() {
  const query = useDreamPages<MyDream>(apiRoutes.myDreams);
  const client = useQueryClient();
  const remove = useMutation({
    mutationFn: (id: number) =>
      apiClient<void>(apiRoutes.dream(id), { method: "DELETE" }),
    onSuccess: () => client.invalidateQueries({ queryKey: ["dreams"] }),
  });
  const items = query.data?.pages.flatMap((page) => page.results);
  return (
    <section>
      <div className="flex flex-wrap items-center justify-between gap-5">
        <h1 className="text-h2 tracking-tight sm:text-h1">Мої мрії</h1>
        <Link href={routes.submitDream} className={buttonVariants()}>
          + Додати мрію
        </Link>
      </div>
      <p className="my-6">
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
      {items?.length === 0 && (
        <p>
          У вас ще немає мрій. Додайте першу, щоб зберегти чернетку або
          опублікувати її.
        </p>
      )}
      <ul className="my-6 space-y-4">
        {items?.map((d) => (
          <li
            key={d.id}
            className="grid items-center gap-4 rounded-3xl bg-white p-5 sm:grid-cols-[130px_minmax(0,1fr)] xl:grid-cols-[130px_minmax(0,1fr)_auto]"
          >
            <DreamPhoto src={d.image} className="h-28 w-32 rounded-2xl" />
            <div className="min-w-0 break-words">
              <h2 className="text-h3">{d.title || "Без назви"}</h2>
              {d.fundraising ? (
                <div className="my-2 text-label">
                  <p>
                    Зібрано {money(d.fundraising.total_collected)} із{" "}
                    {money(d.fundraising.goal)}
                  </p>
                  <progress
                    aria-label="Прогрес збору"
                    className="w-full accent-berry"
                    max={100}
                    value={Number(d.fundraising.progress_percentage)}
                  />
                  <p>
                    {d.fundraising.is_completed
                      ? "Цілі досягнуто"
                      : d.fundraising.is_closed
                        ? "Банку закрито"
                        : `Залишилось зібрати ${money(d.fundraising.remaining_amount)}`}
                  </p>
                </div>
              ) : (
                d.budget && <p className="my-2">{money(d.budget)}</p>
              )}
              {d.status === "reserved" && d.reserved_until && (
                <p>
                  Заброньовано до{" "}
                  <time dateTime={d.reserved_until}>
                    {dateFormat.format(new Date(d.reserved_until))}
                  </time>{" "}
                  (Київ)
                </p>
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
                {statuses[d.status]}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-2 sm:col-span-2 xl:col-span-1 xl:flex-col">
              {d.status === "published" && (
                <Link className="underline" href={routes.dream(d.id)}>
                  Переглянути
                </Link>
              )}
              {(d.status === "draft" || d.status === "published") && (
                <>
                  <Link
                    className={buttonVariants({
                      variant: "outline",
                      className: "px-5",
                    })}
                    href={routes.editDream(d.id)}
                  >
                    {d.status === "draft" ? "Продовжити" : "Редагувати"}
                  </Link>
                  <Button
                    variant="link"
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
            </div>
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
    </section>
  );
}
