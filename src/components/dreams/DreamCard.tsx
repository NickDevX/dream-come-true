"use client";
import { Gift } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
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
import { FundraisingProgress } from "./FundraisingProgress";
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
const placeholderDreams: Dream[] = [
  {
    id: -1,
    title: "Тепла зимова куртка",
    description:
      "Донька росте дуже швидко, і торішня куртка вже мала. Будемо вдячні за теплу річ на зиму.",
    age: 8,
    recipient_name: "Оленка",
    recipient_category: "child",
    budget: "2400",
    image: null,
    status: "published",
    fulfillment_method: "delivery",
    is_saved: false,
    fundraising: null,
  },
  {
    id: -2,
    title: "Тонометр для дому",
    description:
      "Автоматичний тонометр для щоденного контролю тиску вдома, щоб не ходити щоразу до амбулаторії.",
    age: 74,
    recipient_name: "Ганна Іванівна",
    recipient_category: "elderly",
    budget: "1500",
    image: null,
    status: "published",
    fulfillment_method: "monobank",
    is_saved: false,
    fundraising: {
      goal: "1500",
      total_collected: "900",
      remaining_amount: "600",
      progress_percentage: "60",
      last_synced_at: null,
      completed_at: null,
      is_completed: false,
      is_closed: false,
      is_active: true,
    },
  },
  {
    id: -3,
    title: "Набір теплої постільної білизни",
    description:
      "Після переїзду облаштовуємо нову кімнату — дуже потрібен теплий комплект для спокійного сну.",
    age: null,
    recipient_name: "Сім’я Коваленків",
    recipient_category: "idp",
    budget: "1800",
    image: null,
    status: "published",
    fulfillment_method: "delivery",
    is_saved: false,
    fundraising: null,
  },
];

function PlaceholderDreamCard({ dream }: { dream: Dream }) {
  const { title, description, budget, image, fundraising } = dream;
  return (
    <article className="relative flex min-w-0 flex-col break-words">
      <div className="rounded-3xl">
        <DreamPhoto src={image} className="aspect-[420/230] rounded-3xl" />
        <span className="absolute top-5 left-4 rounded-full bg-honey px-5 py-2 text-label">
          {dream.fulfillment_method === "monobank" ? "Банка mono" : "Подарунок"}
        </span>
      </div>
      <div className="flex flex-1 flex-col px-5 pt-5 md:min-h-[252px]">
        <p className="text-berry text-caption">{person(dream)}</p>
        <h3 className="mt-3.5 line-clamp-2">{title}</h3>
        <p className="my-4 line-clamp-3 leading-[1.4]">{description}</p>
        {fundraising && (
          <div className="mb-5">
            <FundraisingProgress jar={fundraising} compact />
          </div>
        )}
        <div className="mt-auto flex flex-wrap items-center justify-between gap-2">
          {!fundraising && <strong className="text-h3">{money(budget)}</strong>}
          <Link
            href={routes.catalog}
            className={buttonVariants({ variant: "secondary" })}
          >
            До мрій →
          </Link>
        </div>
      </div>
    </article>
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
          <div className="mb-5">
            <FundraisingProgress jar={fundraising} compact />
          </div>
        )}
        <div className="mt-auto flex flex-wrap items-center justify-between gap-2">
          {!fundraising && <strong className="text-h3">{money(budget)}</strong>}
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
      ? `${apiRoutes.dreams}?quantity=12`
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
      <DreamResults query={query} featured={featured} filtered={!!filters} />
    </>
  );
}
export function DreamResults({
  query,
  featured = false,
  filtered = false,
  saved = false,
}: {
  query: ReturnType<typeof useDreamPages<Dream>>;
  featured?: boolean;
  filtered?: boolean;
  saved?: boolean;
}) {
  const all = query.data?.pages.flatMap((page) => page.results) ?? [];
  const items = featured
    ? all
        .filter(
          (dream) =>
            dream.status === "published" &&
            (dream.fulfillment_method === "delivery" ||
              dream.fundraising?.is_active),
        )
        .slice(0, 3)
    : all;

  const { fetchNextPage, isFetching, hasNextPage, isError } = query;
  const needsMore = featured && items.length < 3 && hasNextPage && !isError;
  useEffect(() => {
    if (needsMore && !isFetching) void fetchNextPage();
  }, [needsMore, isFetching, fetchNextPage]);

  if (query.isPending || (needsMore && !items.length))
    return <output className="mt-8 block">Завантажуємо мрії…</output>;
  return (
    <div className="mt-8 space-y-6">
      {items.length ? (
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
      ) : featured ? (
        <div className="grid gap-8 md:grid-cols-3 md:gap-2.5">
          {placeholderDreams.map((d) => (
            <PlaceholderDreamCard key={d.id} dream={d} />
          ))}
        </div>
      ) : (
        !query.isError && (
          <div className="space-y-4 rounded-3xl bg-ivory p-6">
            <output>
              {saved
                ? "Поки що список порожній. Натисніть сердечко на картці мрії."
                : filtered
                  ? "За цими умовами мрій не знайдено. Спробуйте змінити фільтри."
                  : "Зараз немає опублікованих мрій. Нові мрії з’являться тут після публікації."}
            </output>
            {!saved && !filtered && (
              <Button
                variant="outline"
                className="block"
                disabled={query.isFetching}
                onClick={() => query.refetch()}
              >
                {query.isFetching ? "Оновлюємо…" : "Оновити список"}
              </Button>
            )}
          </div>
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
