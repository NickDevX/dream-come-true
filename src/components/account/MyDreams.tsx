"use client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { DreamPhoto } from "@/components/dreams/DreamCard";
import { FundraisingProgress } from "@/components/dreams/FundraisingProgress";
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
                    className=""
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
