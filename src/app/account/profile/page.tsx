"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { LockKeyhole } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { type Profile, useProfile } from "@/hooks/useProfile";
import { ApiError, apiClient } from "@/lib/apiClient";
import { apiRoutes, routes } from "@/lib/routes";
import { useAuthStore } from "@/lib/useAuthStore";
import {
  type Choices,
  fields,
  formValues,
  profileBody,
  type Values,
} from "./profile-form";

const required = [
  "firstName",
  "lastName",
  "phone",
  "birthDate",
  "recipientCategory",
  "novaPostBranchName",
] as const;

export default function ProfilePage() {
  const { data } = useProfile();
  return data ? <ProfileForm key={data.id} user={data} /> : null;
}

function ProfileForm({ user }: { user: Profile }) {
  const client = useQueryClient();
  const generation = useAuthStore((state) => state.generation);
  const choices = useQuery({
    queryKey: ["profile-choices"],
    queryFn: ({ signal }) =>
      apiClient<Choices>(apiRoutes.profileChoices, { signal }),
    staleTime: Infinity,
  });
  const [avatar, setAvatar] = useState<File | null>();
  const [preview, setPreview] = useState("");
  const [notice, setNotice] = useState("");
  const upload = useRef<HTMLInputElement>(null);
  const {
    register,
    control,
    handleSubmit,
    reset,
    setError,
    clearErrors,
    formState: { dirtyFields, isDirty, errors },
  } = useForm<Values>({
    defaultValues: formValues(user),
  });
  const values = useWatch({ control });
  const filled = required.filter((key) => values[key]?.trim()).length;
  const percent = Math.round((100 * filled) / required.length);

  useEffect(() => {
    if (!avatar) return;
    const url = URL.createObjectURL(avatar);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [avatar]);
  const photo = avatar === undefined ? user.avatar : avatar && preview;

  const save = useMutation({
    mutationFn: (data: Values) =>
      apiClient<Profile>(apiRoutes.me, {
        method: "PATCH",
        body: profileBody(data, dirtyFields, avatar),
      }),
    onSuccess: async (profile, data) => {
      const queryKey = ["me", generation];
      await client.cancelQueries({ queryKey });
      if (useAuthStore.getState().generation !== generation) return;
      client.setQueryData(queryKey, profile);
      if (profile.firstName !== user.firstName)
        void client.invalidateQueries({ queryKey: ["dreams", generation] });
      if (
        dirtyFields.novaPostBranchName &&
        profile.novaPostBranchName !== data.novaPostBranchName.trim()
      ) {
        setError("novaPostBranchName", {
          message:
            "Сервер не зберіг відділення. Потрібне оновлення API профілю.",
        });
        setNotice("Перевірте відділення Нової пошти.");
        return;
      }
      reset(formValues(profile));
      setAvatar(undefined);
      setNotice("Зміни збережено.");
    },
    onError: (error) => {
      if (error instanceof ApiError) {
        for (const [key] of fields) {
          const message = error.data[key];
          if (message) setError(key, { message: String(message) });
        }
        if (error.status === 503) {
          setNotice(
            "Сервіс тимчасово недоступний. Спробуйте зберегти зміни пізніше.",
          );
          return;
        }
        if (error.data.avatar) {
          setNotice(String(error.data.avatar));
          return;
        }
      }
      setNotice(
        "Не вдалося зберегти зміни. Перевірте дані або спробуйте ще раз.",
      );
    },
  });

  return (
    <section className="min-w-0">
      <h1 className="text-h2 tracking-tight sm:text-h1">
        {user.isComplete ? "Мій профіль" : "Доповніть профіль"}
      </h1>
      <p className="mt-8">
        {!user.isComplete && "Потрібно лише для подання власної мрії · "}
        Заповнено {percent}%
      </p>
      <progress
        aria-label="Заповнення профілю"
        max={100}
        value={percent}
        className="mt-6 block h-2 w-full overflow-hidden rounded-full accent-berry [&::-webkit-progress-bar]:bg-white [&::-webkit-progress-value]:bg-berry"
      />
      <form
        className="mt-10 rounded-[30px] bg-white p-5 sm:p-10"
        onChangeCapture={() => setNotice("")}
        onSubmit={handleSubmit((data) => {
          clearErrors();
          setNotice("");
          save.mutate(data);
        })}
      >
        <fieldset disabled={save.isPending} className="min-w-0">
          <div className="flex flex-wrap items-center gap-6">
            <span className="grid size-14 shrink-0 place-items-center overflow-hidden rounded-full bg-berry font-bold text-white">
              {photo ? (
                <Image
                  unoptimized
                  src={photo}
                  width={56}
                  height={56}
                  alt="Фото профілю"
                  className="size-full object-cover"
                />
              ) : (
                (
                  [user.firstName, user.lastName].filter(Boolean).join(" ") ||
                  user.fullName ||
                  user.email
                )
                  .split(/\s+/)
                  .slice(0, 2)
                  .map((part) => part[0])
                  .join("")
                  .toUpperCase()
              )}
            </span>
            <input
              type="file"
              hidden
              ref={upload}
              accept="image/png,image/jpeg"
              onChange={(event) => {
                const file = event.target.files?.[0];
                event.target.value = "";
                if (!file) return;
                if (
                  file.size > 5 * 1024 * 1024 ||
                  !["image/png", "image/jpeg"].includes(file.type)
                ) {
                  setNotice("Оберіть PNG або JPEG до 5 МБ.");
                  return;
                }
                setAvatar(file);
              }}
            />
            <Button
              type="button"
              variant="outline"
              onClick={() => upload.current?.click()}
            >
              Змінити фото
            </Button>
            {photo && (
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setAvatar(user.avatar ? null : undefined);
                  setNotice("");
                }}
              >
                Видалити фото
              </Button>
            )}
          </div>
          {choices.isError && (
            <p role="alert" className="mt-6">
              Не вдалося завантажити області й категорії.{" "}
              <button
                type="button"
                className="underline"
                onClick={() => void choices.refetch()}
              >
                Повторити
              </button>
            </p>
          )}
          <div className="mt-10 grid gap-7 md:grid-cols-2">
            {fields.map(([name, label, type]) => {
              const props = {
                id: name,
                ...register(name),
                "aria-invalid": Boolean(errors[name]),
                "aria-describedby": errors[name] ? `${name}-error` : undefined,
              };
              return (
                <label
                  htmlFor={name}
                  key={name}
                  className={`grid min-w-0 content-start gap-2 text-label ${name === "bio" ? "md:col-span-2" : ""}`}
                >
                  {label}
                  {type === "regions" || type === "recipientCategories" ? (
                    <select
                      {...props}
                      disabled={!choices.data}
                      value={values[name] ?? ""}
                      className="h-[54px] w-full min-w-0 rounded-[14px] border border-pine bg-white px-4 aria-invalid:border-berry"
                    >
                      <option value="">
                        {choices.isPending
                          ? "Завантажуємо…"
                          : type === "regions"
                            ? "Оберіть область"
                            : "Оберіть категорію"}
                      </option>
                      {choices.data?.[type].map(({ value, label }) => (
                        <option key={value} value={value}>
                          {label}
                        </option>
                      ))}
                    </select>
                  ) : type === "textarea" ? (
                    <textarea
                      {...props}
                      rows={4}
                      maxLength={1000}
                      className="w-full resize-y rounded-[14px] border border-pine p-4 aria-invalid:border-berry"
                    />
                  ) : (
                    <Input
                      {...props}
                      type={type}
                      readOnly={name === "email"}
                      maxLength={
                        name === "novaPostBranchName"
                          ? 500
                          : name === "city"
                            ? 100
                            : type === "text"
                              ? 50
                              : undefined
                      }
                      placeholder={
                        name === "novaPostBranchName"
                          ? "Львів, відділення №12"
                          : type === "tel"
                            ? "+380671234567"
                            : undefined
                      }
                      pattern={
                        type === "tel" ? "\\+[1-9][0-9]{7,14}" : undefined
                      }
                    />
                  )}
                  {errors[name] && (
                    <span
                      className="text-berry text-caption"
                      role="alert"
                      id={`${name}-error`}
                    >
                      {errors[name]?.message}
                    </span>
                  )}
                </label>
              );
            })}
          </div>
          <div className="mt-8 flex gap-3 rounded-2xl bg-ivory p-5 text-base">
            <LockKeyhole className="shrink-0" />
            Телефон і дані доставки не відображатимуться в публічній картці.
          </div>
          <div className="mt-10 flex flex-wrap gap-4">
            <Button
              disabled={save.isPending || (!isDirty && avatar === undefined)}
              type="submit"
            >
              {save.isPending ? "Зберігаємо…" : "Зберегти зміни"}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                reset(formValues(user));
                setAvatar(undefined);
                setNotice("");
              }}
            >
              Скасувати
            </Button>
          </div>
          <div className="mt-6 flex flex-wrap gap-6 font-semibold underline underline-offset-4">
            <Link href={user.isComplete ? routes.myDreams : routes.dreams}>
              {user.isComplete ? "Мої мрії" : "Заповнити пізніше"}
            </Link>
            {user.isComplete && (
              <Link href={routes.verifyIdentity}>Підтвердити особу</Link>
            )}
          </div>
        </fieldset>
        <output className="mt-4 block text-label">{notice}</output>
      </form>
    </section>
  );
}
