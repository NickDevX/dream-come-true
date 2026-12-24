"use client";
import { Gift } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { Button, buttonVariants } from "@/components/ui/button";
import { useDreamPages } from "@/hooks/useDreams";
import { type Dream, dreamError, money, person } from "@/lib/dreams";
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
    <article className="relative flex min-w-0 flex-col overflow-hidden break-words rounded-3xl bg-white pb-6">
      <div>
        <DreamPhoto src={image} className="aspect-[420/230] rounded-t-3xl" />
        <span className="absolute top-5 left-4 rounded-full bg-honey px-5 py-2 text-label">
          {dream.fulfillment_method === "monobank" ? "Банка mono" : "Подарунок"}
        </span>
      </div>
      <div className="flex flex-1 flex-col px-6 pt-5 md:min-h-[252px]">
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

const filterCategories = [
  ["", "Усі"],
  ["child", "Діти"],
  ["idp", "ВПО"],
  ["elderly", "Люди поважного віку"],
] as const;

function foundLabel(count: number) {
  const mod10 = count % 10;
  const mod100 = count % 100;
  const word =
    mod10 === 1 && mod100 !== 11
      ? "мрію"
      : mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)
        ? "мрії"
        : "мрій";
  return `Знайдено ${count} ${word}`;
}

export function DreamCard({ dream }: { dream: Dream }) {
  const { id, title, description, budget, image, fundraising } = dream;
  const href = routes.dream(id);
  return (
    <article className="relative flex min-w-0 flex-col overflow-hidden break-words rounded-3xl bg-white pb-6">
      <Link
        href={href}
        aria-label={title}
        className="focus-visible:ring-2 focus-visible:ring-honey"
      >
        <DreamPhoto src={image} className="aspect-[420/230] rounded-t-3xl" />
        <span className="absolute top-5 left-4 rounded-full bg-honey px-5 py-2 text-label">
          {dream.fulfillment_method === "monobank" ? "Банка mono" : "Подарунок"}
        </span>
      </Link>
      <SaveDream dream={dream} compact />
      <div className="flex flex-1 flex-col px-6 pt-5 md:min-h-[252px]">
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
const filterKeys = [
  "search",
  "min_price",
  "max_price",
  "category",
  "fulfillment_method",
] as const;
type FilterValues = Record<(typeof filterKeys)[number], string>;

const filterMethods = [
  ["", "Усі"],
  ["delivery", "Подарунок"],
  ["monobank", "Банка mono"],
] as const;

function readFilters(params: URLSearchParams): FilterValues {
  return {
    search: params.get("search") ?? "",
    min_price: params.get("min_price") ?? "",
    max_price: params.get("max_price") ?? "",
    category: params.get("category") ?? "",
    fulfillment_method: params.get("fulfillment_method") ?? "",
  };
}

function buildFilterQuery(values: FilterValues) {
  const params = new URLSearchParams();
  for (const key of filterKeys) {
    const value = values[key].trim();
    if (value) params.set(key, value);
  }
  return params.toString();
}

export function DreamGrid({ featured = false }: { featured?: boolean }) {
  const query = useDreamPages<Dream>(
    featured ? `${apiRoutes.dreams}?quantity=12` : apiRoutes.dreams,
  );
  return <DreamResults query={query} featured={featured} />;
}

function isValidPrice(value: string) {
  const trimmed = value.trim();
  if (!trimmed) return true;
  if (!/^\d+(\.\d{1,2})?$/.test(trimmed)) return false;
  return Number(trimmed) <= 99999999.99;
}

export function CatalogDreamGrid() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const urlFilters = readFilters(searchParams);
  const filters = buildFilterQuery(urlFilters);

  const [search, setSearch] = useState(urlFilters.search);
  const [minPrice, setMinPrice] = useState(urlFilters.min_price);
  const [maxPrice, setMaxPrice] = useState(urlFilters.max_price);
  const [category, setCategory] = useState(urlFilters.category);
  const [method, setMethod] = useState(urlFilters.fulfillment_method);

  const lastPushedRef = useRef(filters);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearTimer = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const applyFilters = useCallback(
    (next: FilterValues) => {
      clearTimer();
      const qs = buildFilterQuery(next);
      lastPushedRef.current = qs;
      if (qs !== filters) {
        router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
      }
    },
    [clearTimer, filters, pathname, router],
  );

  useEffect(() => {
    if (filters === lastPushedRef.current) return;
    clearTimer();
    lastPushedRef.current = filters;
    const next = readFilters(new URLSearchParams(filters));
    setSearch(next.search);
    setMinPrice(next.min_price);
    setMaxPrice(next.max_price);
    setCategory(next.category);
    setMethod(next.fulfillment_method);
  }, [clearTimer, filters]);

  useEffect(() => {
    if (!isValidPrice(minPrice) || !isValidPrice(maxPrice)) return;
    const next: FilterValues = {
      search,
      min_price: minPrice,
      max_price: maxPrice,
      category,
      fulfillment_method: method,
    };
    const nextQs = buildFilterQuery(next);
    if (nextQs === filters) return;

    timerRef.current = setTimeout(() => {
      timerRef.current = null;
      lastPushedRef.current = nextQs;
      router.replace(nextQs ? `${pathname}?${nextQs}` : pathname, {
        scroll: false,
      });
    }, 1000);

    return clearTimer;
  }, [
    search,
    minPrice,
    maxPrice,
    category,
    method,
    filters,
    pathname,
    router,
    clearTimer,
  ]);

  const hasDraftOrApplied = Boolean(
    filters ||
      search.trim() ||
      minPrice.trim() ||
      maxPrice.trim() ||
      category.trim() ||
      method.trim(),
  );

  const resetAll = () => {
    clearTimer();
    setSearch("");
    setMinPrice("");
    setMaxPrice("");
    setCategory("");
    setMethod("");
    applyFilters({
      search: "",
      min_price: "",
      max_price: "",
      category: "",
      fulfillment_method: "",
    });
  };

  const query = useDreamPages<Dream>(
    filters ? `${apiRoutes.dreams}?${filters}` : apiRoutes.dreams,
  );
  return (
    <>
      <form
        className="mt-8 rounded-[28px] bg-white p-6 sm:p-7"
        onSubmit={(event) => {
          event.preventDefault();
          applyFilters({
            search,
            min_price: minPrice,
            max_price: maxPrice,
            category,
            fulfillment_method: method,
          });
        }}
        onReset={(event) => {
          event.preventDefault();
          resetAll();
        }}
      >
        <div className="flex flex-wrap items-end gap-4">
          <label className="grid min-w-[220px] flex-1 gap-2 font-bold text-label">
            Пошук за назвою
            <input
              name="search"
              maxLength={150}
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Наприклад, акварелі"
              className={cn(
                "h-[54px] w-full min-w-0 rounded-[14px] border bg-white px-4 font-normal text-pine outline-none transition-shadow placeholder:text-pine/50 focus:ring-2 focus:ring-honey",
                search.trim() ? "border-[#536b62]" : "border-[#c5d0c7]",
              )}
            />
          </label>
          <label className="grid w-full gap-2 font-bold text-label sm:w-[186px]">
            Бюджет від, ₴
            <input
              name="min_price"
              type="number"
              value={minPrice}
              onChange={(event) => setMinPrice(event.target.value)}
              placeholder="0"
              min="0"
              max="99999999.99"
              step="0.01"
              className={cn(
                "h-[54px] w-full rounded-[14px] border bg-white px-4 font-normal text-pine outline-none transition-shadow placeholder:text-pine/50 focus:ring-2 focus:ring-honey",
                minPrice.trim() ? "border-[#536b62]" : "border-[#c5d0c7]",
              )}
            />
          </label>
          <label className="grid w-full gap-2 font-bold text-label sm:w-[196px]">
            Бюджет до, ₴
            <input
              name="max_price"
              type="number"
              value={maxPrice}
              onChange={(event) => setMaxPrice(event.target.value)}
              placeholder="Будь-яка сума"
              min="0"
              max="99999999.99"
              step="0.01"
              className={cn(
                "h-[54px] w-full rounded-[14px] border bg-white px-4 font-normal text-pine outline-none transition-shadow placeholder:text-pine/50 focus:ring-2 focus:ring-honey",
                maxPrice.trim() ? "border-[#536b62]" : "border-[#c5d0c7]",
              )}
            />
          </label>
          <button
            type="reset"
            className={cn(
              "h-[54px] cursor-pointer px-3 font-bold text-label transition-colors hover:underline",
              hasDraftOrApplied ? "text-berry" : "text-[#536b62]",
            )}
          >
            Скинути
          </button>
        </div>
        <div className="mt-6 flex flex-wrap items-center gap-2.5">
          <span className="mr-4 font-bold text-label text-pine">Для кого</span>
          {filterCategories.map(([value, label]) => {
            const active = category === value;
            return (
              <button
                key={value || "all"}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  setCategory(value);
                  applyFilters({
                    search,
                    min_price: minPrice,
                    max_price: maxPrice,
                    category: value,
                    fulfillment_method: method,
                  });
                }}
                className={cn(
                  "h-[46px] cursor-pointer rounded-full px-7 font-bold text-label transition-colors",
                  active
                    ? "bg-pine text-white"
                    : "bg-ivory text-pine hover:bg-[#e5e8dc]",
                )}
              >
                {label}
              </button>
            );
          })}
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-2.5">
          <span className="mr-4 font-bold text-label text-pine">
            Спосіб допомоги
          </span>
          {filterMethods.map(([value, label]) => {
            const active = method === value;
            return (
              <button
                key={value || "all"}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  setMethod(value);
                  applyFilters({
                    search,
                    min_price: minPrice,
                    max_price: maxPrice,
                    category,
                    fulfillment_method: value,
                  });
                }}
                className={cn(
                  "h-[46px] cursor-pointer rounded-full px-7 font-bold text-label transition-colors",
                  active
                    ? "bg-pine text-white"
                    : "bg-ivory text-pine hover:bg-[#e5e8dc]",
                )}
              >
                {label}
              </button>
            );
          })}
        </div>
      </form>
      <DreamResults
        query={query}
        filtered={Boolean(filters)}
        onReset={resetAll}
      />
    </>
  );
}
function DreamCardSkeleton() {
  return (
    <div
      aria-hidden
      className="flex min-w-0 animate-pulse flex-col overflow-hidden rounded-3xl bg-white pb-6"
    >
      <div className="aspect-[420/230] w-full rounded-t-3xl bg-pine/10" />
      <div className="flex flex-1 flex-col px-6 pt-5 md:min-h-[252px]">
        <div className="h-3.5 w-32 rounded-full bg-pine/10" />
        <div className="mt-4 h-6 w-3/4 rounded-full bg-pine/10" />
        <div className="mt-5 space-y-2">
          <div className="h-4 w-full rounded-full bg-pine/10" />
          <div className="h-4 w-5/6 rounded-full bg-pine/10" />
        </div>
        <div className="mt-auto flex items-center justify-between gap-2 pt-6">
          <div className="h-6 w-20 rounded-full bg-pine/10" />
          <div className="h-[46px] w-32 rounded-full bg-pine/10" />
        </div>
      </div>
    </div>
  );
}

export function DreamResults({
  query,
  featured = false,
  filtered = false,
  saved = false,
  onReset,
}: {
  query: ReturnType<typeof useDreamPages<Dream>>;
  featured?: boolean;
  filtered?: boolean;
  saved?: boolean;
  onReset?: () => void;
}) {
  const all = query.data?.pages.flatMap((page) => page.results) ?? [];
  const totalCount = query.data?.pages[0]?.count ?? all.length;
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
    return (
      <output aria-label="Завантажуємо мрії" className="mt-10 block space-y-8">
        {!featured && !saved && (
          <div className="h-7 w-36 animate-pulse rounded-full bg-pine/10" />
        )}
        <div
          className={cn(
            "grid gap-6",
            saved ? "lg:grid-cols-2" : "md:grid-cols-3 md:gap-4",
          )}
        >
          {(saved ? [1, 2] : [1, 2, 3]).map((n) => (
            <DreamCardSkeleton key={n} />
          ))}
        </div>
      </output>
    );
  return (
    <div className="mt-10 space-y-8">
      {!featured && !saved && (
        <h2 className="text-h3">
          {items.length === 0 && !query.isError
            ? "Немає результатів"
            : filtered
              ? foundLabel(totalCount)
              : "Усі мрії"}
        </h2>
      )}
      {items.length ? (
        <div
          className={cn(
            "grid gap-6",
            saved ? "lg:grid-cols-2" : "md:grid-cols-3 md:gap-4",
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
          <div className="grid justify-items-center rounded-[28px] bg-white px-6 py-16 text-center">
            <p className="font-bold font-script text-[36px] text-berry leading-[1.2]">
              Пошукаємо ще?
            </p>
            <h3 className="mt-4 text-h2 text-pine">Таких мрій поки немає</h3>
            <p className="mt-3 text-body text-pine">
              {filtered
                ? "Змініть назву або розширте діапазон бюджету."
                : saved
                  ? "Натисніть сердечко на картці мрії, щоб додати її сюди."
                  : "Нові мрії з’являться тут після публікації."}
            </p>
            {filtered && onReset ? (
              <Button
                variant="secondary"
                className="mt-8 px-12"
                onClick={onReset}
              >
                Скинути фільтри
              </Button>
            ) : (
              !saved && (
                <Button
                  variant="outline"
                  className="mt-8"
                  disabled={query.isFetching}
                  onClick={() => query.refetch()}
                >
                  {query.isFetching ? "Оновлюємо…" : "Оновити список"}
                </Button>
              )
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
        <div className="flex justify-center pt-2">
          <Button
            variant="secondary"
            className="px-14"
            disabled={query.isFetching}
            onClick={() => query.fetchNextPage()}
          >
            Показати ще
          </Button>
        </div>
      )}
    </div>
  );
}
