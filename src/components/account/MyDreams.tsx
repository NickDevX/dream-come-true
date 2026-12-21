"use client";

import {
  ArrowRight,
  BookOpen,
  Brush,
  Guitar,
  Palette,
  Plus,
  Radio,
} from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { StaticNotice } from "@/components/StaticNotice";
import { buttonVariants } from "@/components/ui/button";
import { routes } from "@/lib/routes";

const dreams = [
  {
    title: "Акустична гітара",
    status: "На модерації",
    icon: Guitar,
    href: routes.dreamStatus("pending"),
  },
  {
    title: "Етюдник",
    status: "Потрібні зміни",
    icon: Brush,
    href: routes.editDream,
  },
  {
    title: "Нотний зошит",
    status: "Чернетка",
    icon: BookOpen,
    href: routes.draftDream,
  },
  {
    title: "Радіо",
    status: "Опубліковано",
    icon: Radio,
    href: routes.dreamStatus("published"),
  },
  {
    title: "Фарби",
    status: "Відхилено",
    icon: Palette,
    href: routes.dreamStatus("rejected"),
  },
];

const notices = {
  pending: {
    title: "Мрія на модерації",
    text: "Ми надішлемо результат на вашу пошту. Після схвалення історія з’явиться в каталозі.",
  },
  rejected: {
    title: "Заявку відхилено",
    text: "Ця мрія повторює вже подану історію. Перегляньте свої заявки в кабінеті.",
  },
  published: {
    title: "Мрію опубліковано",
    text: "Історія «Радіо» доступна в каталозі мрій.",
  },
};

export function MyDreams() {
  const status = useSearchParams().get("status");
  if (status === "pending" || status === "rejected" || status === "published") {
    const { title, text } = notices[status];
    return (
      <section>
        <h1 className="text-h2 tracking-tight sm:text-h1">{title}</h1>
        <div className="mt-8 flex flex-col rounded-[32px] bg-white p-5 sm:mt-16 sm:min-h-[570px] sm:px-12 sm:py-[54px]">
          <p className="text-berry text-script">Dream Come True</p>
          <p className="mt-8 max-w-[780px] font-bold text-xl sm:mt-16 sm:text-h3">
            {text}
          </p>
          <div className="mt-6">
            <StaticNotice />
          </div>
          <div className="mt-auto flex flex-col gap-5 pt-10 sm:mb-14 sm:flex-row sm:flex-wrap">
            <Link
              href={routes.myDreams}
              className={buttonVariants({ className: "xl:w-[328px]" })}
            >
              Мої мрії
            </Link>
            <Link
              href={routes.dreams}
              className={buttonVariants({
                variant: "outline",
                className: "px-5 xl:w-[290px]",
              })}
            >
              Переглянути мрії
            </Link>
          </div>
        </div>
      </section>
    );
  }
  return (
    <section>
      <div className="flex flex-wrap items-center justify-between gap-5">
        <h1 className="text-h2 tracking-tight sm:text-h1">Мої мрії</h1>
        <Link
          href={routes.submitDream}
          className={buttonVariants({ className: "sm:w-[230px]" })}
        >
          <Plus aria-hidden="true" /> Додати мрію
        </Link>
      </div>
      <div className="mt-6 space-y-3">
        <StaticNotice />
        <p>Приклад: подано 2 з 3 цього місяця · Чернетки не враховуються</p>
      </div>
      <ul className="mt-6 space-y-[18px]">
        {dreams.map(({ title, status, icon: Icon, href }) => (
          <li
            key={title}
            className="grid grid-cols-[auto_1fr] items-center gap-4 rounded-3xl bg-white p-4 sm:grid-cols-[130px_1fr_auto] md:gap-[30px] md:pr-[26px]"
          >
            <div className="grid size-16 place-items-center rounded-2xl bg-honey/20 sm:h-[118px] sm:w-[130px]">
              <Icon
                aria-hidden="true"
                className="size-8 sm:size-12"
                strokeWidth={1.5}
              />
            </div>
            <div>
              <h2 className="font-bold text-lg sm:text-h3">{title}</h2>
              <span className="mt-2 inline-flex min-h-[38px] items-center rounded-full bg-honey/30 px-3 text-sm sm:mt-5 sm:w-[196px] sm:px-[18px] sm:text-label">
                {status}
              </span>
            </div>
            <Link
              href={href}
              aria-label={`Відкрити мрію «${title}»`}
              className={buttonVariants({
                variant: "outline",
                className: "col-span-full px-5 sm:col-span-1 xl:w-[204px]",
              })}
            >
              Відкрити <ArrowRight aria-hidden="true" />
            </Link>
          </li>
        ))}
      </ul>
      <Link
        href={routes.dreamLimit}
        className="mt-6 inline-block text-label underline underline-offset-4 hover:text-berry"
      >
        Приклад вичерпаного ліміту
      </Link>
    </section>
  );
}
