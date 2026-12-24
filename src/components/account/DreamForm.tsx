"use client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { DocumentLink } from "@/app/signup/document-link";
import { DreamPhoto } from "@/components/dreams/DreamCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { Profile } from "@/hooks/useProfile";
import { apiClient } from "@/lib/apiClient";
import {
  categories,
  dreamError,
  type EditableDream,
  money,
  writeDream,
} from "@/lib/dreams";
import { apiRoutes, routes } from "@/lib/routes";
import { useAuthStore } from "@/lib/useAuthStore";

export function DreamForm({
  initial,
  profile,
}: {
  initial?: EditableDream;
  profile: Profile;
}) {
  const router = useRouter();
  const client = useQueryClient();
  const published = initial?.status === "published";
  const locked = published && initial.fulfillment_method === "monobank";
  const [id, setId] = useState(initial?.id);
  const [preview, setPreview] = useState(false);
  const [method, setMethod] = useState(
    initial?.fulfillment_method || "delivery",
  );
  const [image, setImage] = useState<File | null | undefined>();
  const [photo, setPhoto] = useState(initial?.image ?? null);
  const [photoError, setPhotoError] = useState(false);
  const [values, setValues] = useState({
    title: initial?.title ?? "",
    description: initial?.description ?? "",
    age: initial?.age?.toString() ?? "",
    recipient_category:
      initial?.recipient_category || profile.recipientCategory,
    budget: initial?.budget ?? "",
    product_url: initial?.product_url ?? "",
    monobank_url: initial?.monobank_url ?? "",
  });
  const mono = method === "monobank";
  const link = mono ? "monobank_url" : "product_url";
  const categoryItems = Object.entries(categories).map(([value, label]) => ({
    value,
    label,
  }));
  useEffect(() => {
    if (!image) {
      setPhoto(image === null ? null : (initial?.image ?? null));
      return;
    }
    const url = URL.createObjectURL(image);
    setPhoto(url);
    return () => URL.revokeObjectURL(url);
  }, [image, initial?.image]);

  function field(key: keyof typeof values) {
    return {
      name: key,
      value: values[key],
      onChange: (
        e: React.ChangeEvent<
          HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
        >,
      ) => setValues({ ...values, [key]: e.target.value }),
    };
  }
  const save = useMutation({
    mutationFn: async (publish: boolean) => {
      const generation = useAuthStore.getState().generation;
      const body = new FormData();
      for (const [key, value] of Object.entries(values)) {
        body.set(key, value.trim());
      }
      body.set("fulfillment_method", method);
      body.set(mono ? "product_url" : "monobank_url", "");
      if (image) body.set("image", image);
      if (image === null && id) body.set("image", "");
      const dream = await writeDream(id, body);
      if (useAuthStore.getState().generation !== generation)
        throw new Error("Session changed");
      setId(dream.id);
      if (publish && !published) {
        await apiClient(apiRoutes.dream(dream.id, "publish"), {
          method: "POST",
        });
      }
    },
    onSuccess: () => router.replace(routes.myDreams),
    onError: (error) => {
      if (dreamError(error).includes("трьох мрій за календарний місяць"))
        router.replace(routes.dreamLimit);
    },
    onSettled: () => client.invalidateQueries({ queryKey: ["dreams"] }),
  });
  const busy = save.isPending || save.isSuccess;
  const message = save.isError && (
    <p role="alert" className="text-berry">
      {dreamError(save.error)}{" "}
      {id && !published && "Чернетка доступна в розділі «Мої мрії»."}
    </p>
  );
  function changeView(next: boolean) {
    save.reset();
    setPreview(next);
    window.scrollTo({ top: 0 });
  }
  return (
    <section className="grid min-w-0 grid-cols-1 gap-6">
      <h1 className="text-h2 tracking-tight sm:text-h1">
        {preview ? "Попередній перегляд" : id ? "Редагувати мрію" : "Нова мрія"}
      </h1>
      {preview ? (
        <div className="grid min-w-0 gap-6 rounded-[32px] bg-white p-5 [overflow-wrap:anywhere] sm:p-10">
          <DreamPhoto src={photo} className="h-52 rounded-3xl sm:h-[308px]" />
          <h2>{values.title}</h2>
          <p className="text-berry text-label">
            {profile.firstName} · {values.age} р. ·{" "}
            {categories[values.recipient_category as keyof typeof categories]}
          </p>
          <p className="whitespace-pre-line">{values.description}</p>
          <strong>
            {mono ? "Банка mono" : "Подарунок"} · {money(values.budget)}
          </strong>
          <p>{values[link]}</p>
          {message}
          <div className="flex flex-wrap gap-4">
            <Button disabled={busy} onClick={() => save.mutate(true)}>
              {save.isPending
                ? "Зберігаємо…"
                : published
                  ? "Зберегти зміни"
                  : "Опублікувати мрію"}
            </Button>
            <Button
              disabled={busy}
              variant="outline"
              onClick={() => changeView(false)}
            >
              Змінити
            </Button>
          </div>
        </div>
      ) : (
        <form
          className="grid min-w-0 grid-cols-1 gap-6 rounded-[32px] bg-white p-5 sm:p-10"
          onSubmit={(e) => {
            e.preventDefault();
            changeView(true);
          }}
        >
          <label htmlFor="dream-title" className="grid gap-2 text-label">
            Назва мрії
            <Input
              id="dream-title"
              required
              minLength={3}
              maxLength={150}
              {...field("title")}
            />
          </label>
          <label className="grid gap-2 text-label">
            Ваша історія
            <textarea
              required
              rows={5}
              maxLength={3000}
              {...field("description")}
              className="min-w-0 rounded-2xl border border-pine p-4 font-normal"
            />
          </label>
          <div className="grid gap-4 sm:grid-cols-[2fr_1fr]">
            <label
              htmlFor="dream-category"
              className="grid min-w-0 gap-2 text-label"
            >
              Категорія отримувача
              <Select
                required
                items={categoryItems}
                value={values.recipient_category || null}
                onValueChange={(value) =>
                  setValues({ ...values, recipient_category: value ?? "" })
                }
              >
                <SelectTrigger id="dream-category">
                  <SelectValue placeholder="Оберіть категорію" />
                </SelectTrigger>
                <SelectContent>
                  {categoryItems.map(({ value, label }) => (
                    <SelectItem key={value} value={value}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </label>
            <label htmlFor="dream-age" className="grid gap-2 text-label">
              Вік отримувача
              <Input
                id="dream-age"
                type="number"
                min={1}
                max={120}
                required
                {...field("age")}
              />
            </label>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <DreamPhoto src={photo} className="h-28 w-40 rounded-2xl" />
            <label className="grid min-w-0 gap-2 text-label">
              Фото мрії • необов’язково (JPEG або PNG, до 5 МБ)
              <input
                type="file"
                className="max-w-full file:cursor-pointer file:rounded-xl file:bg-ivory file:p-3"
                accept="image/png,image/jpeg"
                onChange={(event) => {
                  const selected = event.target.files?.[0];
                  if (!selected) return;
                  event.target.value = "";
                  const invalid =
                    !["image/jpeg", "image/png"].includes(selected.type) ||
                    selected.size > 5 * 1024 * 1024;
                  setPhotoError(invalid);
                  if (!invalid) setImage(selected);
                }}
              />
            </label>
            {photo && (
              <Button
                variant="link"
                type="button"
                onClick={() => {
                  setImage(null);
                  setPhotoError(false);
                }}
              >
                Прибрати фото
              </Button>
            )}
            {photoError && (
              <p role="alert" className="text-berry">
                Фото не додано. Виберіть JPEG або PNG до 5 МБ.
              </p>
            )}
          </div>
          <fieldset disabled={published}>
            <legend className="mb-4 text-h3">Як вам можна допомогти?</legend>
            <div className="flex flex-wrap gap-3">
              {(["delivery", "monobank"] as const).map((option) => (
                <Button
                  key={option}
                  type="button"
                  variant={method === option ? "secondary" : "outline"}
                  aria-pressed={method === option}
                  onClick={() => setMethod(option)}
                >
                  {option === "delivery" ? "З магазину" : "Банка mono"}
                </Button>
              ))}
            </div>
          </fieldset>
          <div className="grid gap-4 sm:grid-cols-[5fr_3fr]">
            <label
              htmlFor="dream-url"
              className="grid min-w-0 gap-2 text-label"
            >
              {mono ? "Посилання на банку" : "Посилання на товар"}
              <Input
                id="dream-url"
                required
                type="url"
                maxLength={2048}
                readOnly={locked}
                pattern={
                  mono ? "https://send[.]monobank[.]ua/jar/.+" : "https?://.+"
                }
                {...field(link)}
              />
            </label>
            <label htmlFor="dream-budget" className="grid gap-2 text-label">
              Сума, ₴
              <Input
                id="dream-budget"
                required
                type="number"
                min="0.01"
                max="99999999.99"
                step="0.01"
                readOnly={locked}
                {...field("budget")}
              />
            </label>
          </div>
          <p className="rounded-2xl bg-ivory p-5">
            {mono
              ? "Сума має збігатися з ціллю банки. Після підключення змінити суму та банку не можна."
              : "Не додавайте адресу, телефон чи документи до опису та фотографій."}
          </p>
          {message}
          <div className="flex flex-wrap gap-4">
            <Button
              type="submit"
              disabled={
                busy ||
                values.title.trim().length < 3 ||
                !values.description.trim()
              }
            >
              Переглянути →
            </Button>
            {!published && (
              <Button
                variant="outline"
                type="button"
                disabled={busy}
                onClick={() => save.mutate(false)}
              >
                {save.isPending ? "Зберігаємо…" : "Зберегти чернетку"}
              </Button>
            )}
          </div>
          <DocumentLink name="terms">Умови використання</DocumentLink>
        </form>
      )}
    </section>
  );
}
