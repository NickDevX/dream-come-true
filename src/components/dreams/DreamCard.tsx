"use client";
import { Gift } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Button, buttonVariants } from "@/components/ui/button";
import { useDreamPages } from "@/hooks/useDreams";
import {
  categories,
  type Dream,
  dreamError,
  money,
  person,
} from "@/lib/dreams";
import { apiRoutes, routes } from "@/lib/routes";
import { cn } from "@/lib/utils";
import { SaveDream } from "./SaveDream";

export function DreamPhoto({
  src,
  className,
}: {
  src: string | null;
  className: string;
}) {
  return (
    <div
      className={cn(
        "relative grid place-items-center overflow-hidden bg-honey/20",
        className,
      )}
    >
      {src ? (
        <Image alt="" src={src} fill unoptimized className="object-cover" />
      ) : (
        <Gift size={48} aria-hidden />
      )}
    </div>
  );
}
export function DreamCard({ dream }: { dream: Dream }) {
  const { id, title, description, budget, image, fundraising } = dream;
  const href = routes.dream(id);
  return (
    <article className="relative flex min-w-0 flex-col break-words">
      <Link
        href={href}
        aria-label={title}
        className="rounded-3xl focus-visible:ring-2 focus-visible:ring-honey"
      >
        <DreamPhoto src={image} className="aspect-[420/230] rounded-3xl" />
        <span className="absolute top-5 left-4 rounded-full bg-honey px-5 py-2 text-label">
          {dream.fulfillment_method === "monobank" ? "Банка mono" : "Подарунок"}
        </span>
      </Link>
      <SaveDream dream={dream} compact />
      <div className="flex flex-1 flex-col px-5 pt-5 md:min-h-[252px]">
        <p className="text-berry text-caption">{person(dream)}</p>
        <h3 className="mt-3.5 line-clamp-2">
          <Link href={href} className="hover:underline">
            {title}
          </Link>
        </h3>
        <p className="my-4 line-clamp-3 leading-[1.4]">{description}</p>
        {fundraising && (
          <p className="mb-3 text-caption">
            Зібрано {money(fundraising.total_collected)} ·{" "}
            {Number(fundraising.progress_percentage)}%
          </p>
        )}
        <div className="mt-auto flex flex-wrap items-center justify-between gap-2">
          <strong className="text-h3">{money(budget)}</strong>
          <Link
            href={href}
            aria-label={`До мрії — ${title}`}
            className={buttonVariants({ variant: "secondary" })}
          >
            До мрії →
          </Link>
        </div>
      </div>
    </article>
  );
}
export function DreamGrid({ featured = false }: { featured?: boolean }) {
  const [filters, setFilters] = useState("");
  const query = useDreamPages<Dream>(
    featured
      ? `${apiRoutes.dreams}?quantity=3`
      : filters
        ? `${apiRoutes.dreams}?${filters}`
        : apiRoutes.dreams,
  );
  return (
    <>
      {!featured && (
        <form
          className="mt-6 flex flex-wrap gap-3"
          onSubmit={(event) => {
            event.preventDefault();
            const params = new URLSearchParams();
            for (const [key, value] of new FormData(event.currentTarget)) {
              if (typeof value === "string" && value.trim())
                params.set(key, value.trim());
            }
            setFilters(params.toString());
          }}
          onReset={() => setFilters("")}
        >
          <input
            name="search"
            aria-label="Пошук мрій"
            maxLength={150}
            placeholder="Пошук мрій"
            className="min-w-0 flex-1 rounded-xl border border-pine px-4 py-3"
          />
          <select
            name="category"
            aria-label="Категорія"
            className="max-w-full rounded-xl border border-pine px-4 py-3"
          >
            <option value="">Усі категорії</option>
            {Object.entries(categories).map(([key, label]) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
          </select>
          <select
            name="fulfillment_method"
            aria-label="Спосіб допомоги"
            className="rounded-xl border border-pine px-4 py-3"
          >
            <option value="">Усі способи</option>
            <option value="delivery">Подарунок</option>
            <option value="monobank">Банка mono</option>
          </select>
          {[
            ["min_price", "Від, ₴"],
            ["max_price", "До, ₴"],
          ].map(([name, label]) => (
            <input
              key={name}
              name={name}
              type="number"
              aria-label={label}
              placeholder={label}
              min="0"
              max="99999999.99"
              step="0.01"
              className="w-28 rounded-xl border border-pine px-3 py-3"
            />
          ))}
          <Button type="submit">Знайти</Button>
          <Button type="reset" variant="outline">
            Скинути
          </Button>
        </form>
      )}
      <DreamResults query={query} featured={featured} />
    </>
  );
}
export function DreamResults({
  query,
  featured = false,
  saved = false,
}: {
  query: ReturnType<typeof useDreamPages<Dream>>;
  featured?: boolean;
  saved?: boolean;
}) {
  const items = query.data?.pages.flatMap((page) => page.results);
  if (query.isPending)
    return <output className="mt-8 block">Завантажуємо мрії…</output>;
  return (
    <div className="mt-8 space-y-6">
      {items?.length ? (
        <div
          className={cn(
            "grid gap-8",
            saved ? "lg:grid-cols-2" : "md:grid-cols-3 md:gap-2.5",
          )}
        >
          {items.map((d) => (
            <DreamCard key={d.id} dream={d} />
          ))}
        </div>
      ) : (
        !query.isError && (
          <p>
            {saved
              ? "Поки що список порожній. Натисніть сердечко на картці мрії."
              : "Мрій поки не знайдено."}
          </p>
        )
      )}
      {query.isError && (
        <p role="alert">
          {dreamError(query.error)}{" "}
          <Button
            variant="link"
            onClick={() =>
              query.isFetchNextPageError
                ? query.fetchNextPage()
                : query.refetch()
            }
          >
            Повторити
          </Button>
        </p>
      )}
      {!featured && query.hasNextPage && !query.isError && (
        <Button
          variant="outline"
          disabled={query.isFetching}
          onClick={() => query.fetchNextPage()}
        >
          Показати ще
        </Button>
      )}
    </div>
  );
}
