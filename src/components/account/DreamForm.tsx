"use client";

import { ArrowRight, BookOpen, Brush, Guitar, Plus } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { DocumentLink } from "@/app/signup/document-link";
import { StaticNotice } from "@/components/StaticNotice";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { routes } from "@/lib/routes";

const samples = {
  create: {
    title: "Акустична гітара",
    story: "Після переїзду хочу знову вчити дітей грати на гітарі.",
    icon: Guitar,
  },
  edit: {
    title: "Етюдник",
    story: "Мені потрібен етюдник формату А3 для занять на природі.",
    icon: Brush,
  },
  draft: {
    title: "Нотний зошит",
    story: "Хочу записувати власні мелодії під час занять музикою.",
    icon: BookOpen,
  },
};

const methods = ["Тільки опис", "Банка mono", "З магазину"] as const;
type Method = (typeof methods)[number];

export function DreamForm({
  mode,
  firstName,
}: {
  mode: keyof typeof samples;
  firstName: string;
}) {
  const sample = samples[mode];
  const Icon = sample.icon;
  const [title, setTitle] = useState(sample.title);
  const [story, setStory] = useState(sample.story);
  const [method, setMethod] = useState<Method>("Тільки опис");
  const [links, setLinks] = useState({ "Банка mono": "", "З магазину": "" });
  const [amount, setAmount] = useState("4500");
  const [photo, setPhoto] = useState("");
  const [photoError, setPhotoError] = useState(false);
  const [preview, setPreview] = useState(false);
  const file = useRef<HTMLInputElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const mono = method === "Банка mono";

  useEffect(() => {
    return () => {
      if (photo) URL.revokeObjectURL(photo);
    };
  }, [photo]);

  function showPreview(next: boolean) {
    setPreview(next);
    heading.current?.focus();
    heading.current?.scrollIntoView({ block: "start" });
  }

  const illustration = (
    <div
      className={`relative grid place-items-center overflow-hidden bg-honey/20 text-pine ${preview ? "h-52 rounded-[32px] sm:h-[308px]" : "h-[110px] w-[156px] rounded-2xl"}`}
    >
      {photo ? (
        <Image
          src={photo}
          alt="Фото мрії"
          fill
          unoptimized
          className="object-cover"
          onError={() => {
            setPhoto("");
            setPhotoError(true);
          }}
        />
      ) : (
        <Icon size={preview ? 104 : 50} strokeWidth={1.4} aria-hidden="true" />
      )}
    </div>
  );

  return (
    <section className="grid min-w-0 grid-cols-1 gap-6">
      <h1
        ref={heading}
        tabIndex={-1}
        className="scroll-mt-32 text-h2 tracking-tight outline-none sm:text-h1"
      >
        {preview
          ? "Перед поданням"
          : mode === "create"
            ? "Нова мрія"
            : "Редагувати мрію"}
      </h1>
      <StaticNotice />
      {preview ? (
        <>
          {illustration}
          <h2 className="break-words">{title}</h2>
          <p className="text-berry text-label">
            {firstName} /{" "}
            {method === "Тільки опис"
              ? "За описом"
              : `${method} · ${Number(amount).toLocaleString("uk-UA")} ₴`}
          </p>
          <p className="whitespace-pre-line break-words">{story}</p>
          {method !== "Тільки опис" && (
            <p className="break-all text-label">{links[method]}</p>
          )}
          <p className="rounded-2xl bg-white p-5">
            Після подання мрію перевірить модератор. Редагування потребує
            повторної перевірки.
          </p>
          <div className="flex flex-col gap-4 sm:flex-row sm:flex-wrap">
            <Link
              href={routes.dreamStatus("pending")}
              className={buttonVariants({ className: "px-4 sm:min-w-[286px]" })}
            >
              Подати на модерацію
            </Link>
            <Button
              type="button"
              variant="outline"
              onClick={() => showPreview(false)}
            >
              Змінити
            </Button>
          </div>
        </>
      ) : (
        <>
          <p className="text-berry">
            {mode === "edit"
              ? "Модератор просить уточнити розмір етюдника."
              : "Приклад ліміту: цього місяця можна подати ще 1 мрію з 3."}
          </p>
          <form
            className="grid min-w-0 grid-cols-1 gap-8 rounded-[32px] bg-white p-5 sm:p-10"
            onSubmit={(event) => {
              event.preventDefault();
              showPreview(true);
            }}
          >
            <label htmlFor="dream-title" className="grid gap-2 text-label">
              Назва мрії
              <Input
                id="dream-title"
                required
                value={title}
                onChange={(event) => setTitle(event.target.value)}
              />
            </label>
            <label className="grid gap-2 text-label">
              Ваша історія
              <textarea
                required
                rows={4}
                value={story}
                onChange={(event) => setStory(event.target.value)}
                className="min-w-0 rounded-2xl border border-pine p-4 font-normal focus-visible:ring-2 focus-visible:ring-honey"
              />
            </label>
            <div className="flex flex-wrap items-center gap-4">
              {illustration}
              <input
                ref={file}
                hidden
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={(event) => {
                  const selected = event.target.files?.[0];
                  if (!selected) return;
                  event.target.value = "";
                  if (
                    !["image/jpeg", "image/png", "image/webp"].includes(
                      selected.type,
                    )
                  ) {
                    setPhotoError(true);
                    return;
                  }
                  setPhotoError(false);
                  setPhoto(URL.createObjectURL(selected));
                }}
              />
              <Button
                type="button"
                variant="outline"
                className="px-6"
                onClick={() => file.current?.click()}
              >
                <Plus aria-hidden="true" />{" "}
                {photo ? "Змінити фото" : "Додати фото"}
              </Button>
              {photo && (
                <Button
                  variant="link"
                  type="button"
                  onClick={() => {
                    setPhoto("");
                    setPhotoError(false);
                  }}
                >
                  Прибрати фото
                </Button>
              )}
              {photoError && (
                <p role="alert" className="text-berry">
                  Оберіть фото у форматі JPEG, PNG або WebP.
                </p>
              )}
            </div>
            <fieldset className="min-w-0">
              <legend className="mb-5 text-h3">Як вам можна допомогти?</legend>
              <div className="grid gap-3 md:grid-cols-3">
                {methods.map((option) => (
                  <Button
                    key={option}
                    type="button"
                    variant={method === option ? "secondary" : "outline"}
                    aria-pressed={method === option}
                    className="min-w-0 px-3"
                    onClick={() => setMethod(option)}
                  >
                    {option}
                  </Button>
                ))}
              </div>
            </fieldset>
            {method === "Тільки опис" ? (
              <p>Достатньо опису. Посилання та точна сума не потрібні.</p>
            ) : (
              <div className="grid gap-4 sm:grid-cols-[5fr_3fr]">
                <label
                  htmlFor="dream-link"
                  className="grid min-w-0 gap-2 text-label"
                >
                  {mono ? "Посилання на банку" : "Посилання на товар"}
                  <Input
                    id="dream-link"
                    required
                    type="url"
                    pattern={
                      mono
                        ? "https://send[.]monobank[.]ua/jar/.+"
                        : "https://.+"
                    }
                    placeholder={
                      mono
                        ? "https://send.monobank.ua/jar/…"
                        : "https://shop.example/guitar"
                    }
                    value={links[method]}
                    onChange={(event) =>
                      setLinks({ ...links, [method]: event.target.value })
                    }
                  />
                </label>
                <label
                  htmlFor="dream-amount"
                  className="grid min-w-0 gap-2 text-label"
                >
                  Сума, ₴
                  <Input
                    id="dream-amount"
                    required
                    type="number"
                    min="0.01"
                    step="0.01"
                    inputMode="decimal"
                    value={amount}
                    onChange={(event) => setAmount(event.target.value)}
                  />
                </label>
              </div>
            )}
            <p className="rounded-2xl bg-ivory p-5">
              {mono
                ? "Перевірте ліміти банку, податки та можливий вплив на соціальні виплати."
                : "Не додавайте адресу, телефон чи документи до опису та фотографій."}
            </p>
            <div className="flex flex-col gap-4 sm:flex-row sm:flex-wrap">
              <Button
                type="submit"
                className="px-5 sm:min-w-[268px]"
                disabled={!title.trim() || !story.trim()}
              >
                Переглянути <ArrowRight aria-hidden="true" />
              </Button>
              <Link
                href={routes.myDreams}
                className={buttonVariants({
                  variant: "outline",
                  className: "px-5 sm:min-w-[238px]",
                })}
              >
                Зберегти чернетку
              </Link>
            </div>
            <div className="text-berry">
              <DocumentLink name="terms">Умови використання</DocumentLink>
            </div>
          </form>
        </>
      )}
    </section>
  );
}
