"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { AccountPreview } from "@/components/account/AccountPreview";
import { DreamForm } from "@/components/account/DreamForm";
import { Button, buttonVariants } from "@/components/ui/button";

import { useProfile } from "@/hooks/useProfile";
import { routes } from "@/lib/routes";

function Submission() {
  const params = useSearchParams();
  const { data: profile, isError, refetch } = useProfile();
  if (params.get("preview") === "limit")
    return (
      <AccountPreview
        title="Цього місяця вже 3 з 3"
        description="Наступну мрію можна буде подати першого числа. Виправлення поточних заявок не використовують ліміт."
      >
        <Link
          href={routes.myDreams}
          className={buttonVariants({ className: "px-7 sm:min-w-[270px]" })}
        >
          До моїх мрій
        </Link>
        <Link
          href={routes.dreams}
          className={buttonVariants({ variant: "outline", className: "px-7" })}
        >
          Переглянути мрії
        </Link>
      </AccountPreview>
    );
  if (isError)
    return (
      <div role="alert">
        Не вдалося перевірити профіль.{" "}
        <Button onClick={() => void refetch()}>Повторити</Button>
      </div>
    );
  if (!profile) return <output>Перевіряємо профіль…</output>;
  if (!profile.isComplete || !profile.canSubmitWish)
    return (
      <section>
        <h1 className="text-h2 tracking-tight sm:text-h1">
          {profile.isComplete
            ? "Подання тимчасово недоступне"
            : "Профіль не заповнено"}
        </h1>
        <div className="mt-8 grid justify-items-start gap-8 rounded-[30px] bg-white p-6 sm:mt-14 sm:p-10">
          <p className="text-berry text-script">Dream Come True</p>
          <p className="font-bold text-xl">
            {profile.isComplete
              ? "Зараз ви не можете подати нову мрію. Перевірте дані профілю."
              : "Щоб подати мрію, заповніть обов’язкові поля профілю та збережіть зміни."}
          </p>
          <Link href={routes.profile} className={buttonVariants()}>
            {profile.isComplete ? "До профілю" : "Доповнити профіль"}
          </Link>
          <Link
            className={buttonVariants({ variant: "outline" })}
            href={routes.dreams}
          >
            Переглянути мрії
          </Link>
        </div>
      </section>
    );
  const value = params.get("mode");
  const mode = value === "draft" || value === "edit" ? value : "create";
  return <DreamForm key={mode} mode={mode} firstName={profile.firstName} />;
}

export default function NewDreamPage() {
  return (
    <Suspense fallback={<output>Перевіряємо профіль…</output>}>
      <Submission />
    </Suspense>
  );
}
