"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { LockKeyhole } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { type Profile, useProfile } from "@/hooks/useProfile";
import { ApiError, apiClient } from "@/lib/apiClient";
import { apiRoutes, routes } from "@/lib/routes";
import { useAuthStore } from "@/lib/useAuthStore";
import { SuggestionDropdown, useDebouncedValue } from "./autocomplete-input";
import {
  type Branch,
  normalizeCity,
  resolveBranch,
  searchBranches,
  uniqueCities,
} from "./branch";
import { matchLocalCities } from "./cities";
import {
  type Choices,
  fields,
  formValues,
  profileBody,
  profileProgress,
  type Values,
} from "./profile-form";

const PROFILE_ERROR_MESSAGES: Record<string, string> = {
  "Enter a valid phone number in international format.":
    "Введіть коректний номер у міжнародному форматі, наприклад +380671234567.",
  "Birth date cannot be in the future.":
    "Дата народження не може бути в майбутньому.",
  "Name must contain at least one letter.":
    "Поле має містити щонайменше одну літеру.",
  "Name may contain only letters, spaces, hyphens and apostrophes.":
    "Дозволені лише літери, пробіли, дефіс та апостроф.",
  "Image size must not exceed 5 MB.":
    "Розмір зображення не має перевищувати 5 МБ.",
};

function translateProfileError(value: unknown): string {
  if (Array.isArray(value)) {
    return value
      .map((item) => translateProfileError(item))
      .filter(Boolean)
      .join(" ");
  }
  const message = String(value);
  return PROFILE_ERROR_MESSAGES[message] ?? message;
}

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
  const [selectedBranch, setSelectedBranch] = useState<Branch>();
  const [openField, setOpenField] = useState<"city" | "branchNumber" | null>(
    null,
  );
  const [avatar, setAvatar] = useState<File | null>();
  const [preview, setPreview] = useState("");
  const [notice, setNotice] = useState("");
  const upload = useRef<HTMLInputElement>(null);
  const {
    register,
    setValue,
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
  const cityText = values.city?.trim() ?? "";
  const branchText = values.branchNumber?.trim() ?? "";
  const cityQuery = useDebouncedValue(cityText);
  const branchQuery = useDebouncedValue(
    [cityText, branchText].filter(Boolean).join(" ").slice(0, 100),
  );
  const cityResults = useQuery({
    queryKey: ["city-suggestions", cityQuery],
    enabled: openField === "city" && cityQuery.length >= 2,
    staleTime: 60_000,
    retry: false,
    queryFn: ({ signal }) => searchBranches(cityQuery, signal),
  });
  const branchResults = useQuery({
    queryKey: ["branch-suggestions", branchQuery],
    enabled: openField === "branchNumber" && branchQuery.length >= 2,
    staleTime: 60_000,
    retry: false,
    queryFn: ({ signal }) => searchBranches(branchQuery, signal),
  });
  const regionOptions =
    choices.data?.regions.filter(({ value }) => value !== "kyiv") ?? [];
  const selectedRegionLabel =
    regionOptions.find(({ value }) => value === values.region)?.label ?? "";
  const matchesSelectedRegion = (region?: string) => {
    if (!selectedRegionLabel) return true;
    if (!region) return false;
    const normalizedRegion = normalizeCity(region);
    if (
      values.region === "kyiv_region" &&
      (normalizedRegion === "київ" ||
        normalizedRegion === "м київ" ||
        normalizedRegion === "київська область")
    ) {
      return true;
    }
    return normalizedRegion === normalizeCity(selectedRegionLabel);
  };
  const findRegionValue = (regionLabel?: string) => {
    if (!regionLabel) return "";
    const normalized = normalizeCity(regionLabel);
    return (
      regionOptions.find(({ label }) => normalizeCity(label) === normalized)
        ?.value ?? ""
    );
  };
  const citySuggestions = (() => {
    const seen = new Set<string>();
    const combined: Array<{
      key: string;
      city: string;
      region: string;
      regionValue?: string;
    }> = [];
    for (const item of matchLocalCities(cityText, values.region)) {
      const id = normalizeCity(item.city);
      if (seen.has(id)) continue;
      seen.add(id);
      combined.push({
        key: `local-${id}`,
        city: item.city,
        region: item.region,
        regionValue: item.regionValue,
      });
    }
    for (const item of uniqueCities(cityResults.data ?? [])) {
      if (!matchesSelectedRegion(item.region)) continue;
      const id = normalizeCity(item.city);
      if (seen.has(id)) continue;
      seen.add(id);
      combined.push({
        key: `api-${item.cityId}`,
        city: item.city,
        region: item.region,
      });
    }
    return values.region ? combined : combined.slice(0, 30);
  })();
  const branchSuggestions = (() => {
    const items = (branchResults.data ?? []).filter((item) =>
      matchesSelectedRegion(item.region),
    );
    if (!cityText) return items;
    const normalized = normalizeCity(cityText);
    const sameCity = items.filter(
      (item) => normalizeCity(item.city) === normalized,
    );
    return sameCity.length > 0 ? sameCity : items;
  })();
  const branchChanged =
    Boolean(dirtyFields.branchNumber) ||
    Boolean(dirtyFields.city && values.branchNumber?.trim());
  const { percent, missing } = profileProgress(
    values,
    branchChanged
      ? Boolean(values.branchNumber?.trim() && values.city?.trim())
      : user.novaPostBranchId,
  );
  const hasChanges = isDirty || avatar !== undefined;
  const activeBranchLabel =
    selectedBranch?.label || (!branchChanged ? user.novaPostBranchName : "");

  useEffect(() => {
    if (!avatar) return;
    const url = URL.createObjectURL(avatar);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [avatar]);
  const photo = avatar === undefined ? user.avatar : avatar && preview;

  const save = useMutation({
    mutationFn: async (data: Values) => {
      let branch: Branch | null | undefined;
      const branchNumber = data.branchNumber.trim();
      if (dirtyFields.branchNumber || (dirtyFields.city && branchNumber)) {
        if (!branchNumber) {
          branch = null;
        } else if (
          selectedBranch &&
          selectedBranch.number === branchNumber &&
          normalizeCity(selectedBranch.city) === normalizeCity(data.city)
        ) {
          branch = selectedBranch;
        } else {
          branch = await resolveBranch(data.city, branchNumber);
          if (!branch) throw new Error("branch");
        }
        if (branch && !matchesSelectedRegion(branch.region)) {
          throw new Error("region-mismatch");
        }
      }
      return apiClient<Profile>(apiRoutes.me, {
        method: "PATCH",
        body: profileBody(data, dirtyFields, avatar, branch),
      });
    },
    onSuccess: async (profile) => {
      const queryKey = ["me", generation];
      await client.cancelQueries({ queryKey });
      if (useAuthStore.getState().generation !== generation) return;
      client.setQueryData(queryKey, profile);
      if (profile.firstName !== user.firstName)
        void client.invalidateQueries({ queryKey: ["dreams", generation] });
      reset(formValues(profile));
      setSelectedBranch(undefined);
      setAvatar(undefined);
      setNotice("Зміни збережено.");
    },
    onError: (error) => {
      if (error.message === "region-mismatch") {
        setError("city", {
          message: "Цей населений пункт не належить до обраної області.",
        });
        return;
      }
      if (error.message === "branch") {
        setError("branchNumber", {
          message:
            "Не вдалося визначити відділення. Перевірте населений пункт і номер.",
        });
        return;
      }
      if (error instanceof ApiError) {
        for (const [key] of fields) {
          const message = error.data[key];
          if (message)
            setError(key, { message: translateProfileError(message) });
        }
        if (error.data.novaPostBranchId || error.data.novaPostCityId) {
          setError("branchNumber", {
            message:
              "Відділення недоступне. Перевірте населений пункт і номер.",
          });
          return;
        }
        if (error.status === 503) {
          setNotice(
            "Сервіс тимчасово недоступний. Спробуйте зберегти зміни пізніше.",
          );
          return;
        }
        if (error.data.avatar) {
          setNotice(translateProfileError(error.data.avatar));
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
        {user.canSubmitWish ? "Мій профіль" : "Доповніть профіль"}
      </h1>
      <p className="mt-8">Заповнено {percent}% обов’язкових полів</p>
      <progress
        aria-label="Заповнення профілю"
        max={100}
        value={percent}
        className="mt-6 block h-2 w-full overflow-hidden rounded-full accent-berry [&::-webkit-progress-bar]:bg-white [&::-webkit-progress-value]:bg-berry"
      />
      {missing.length > 0 ? (
        <p className="mt-4 text-label">
          Для подання мрії заповніть{" "}
          {missing.map((label) => `«${label}»`).join(", ")}.
        </p>
      ) : hasChanges ? (
        <p className="mt-4 text-label">Збережіть зміни, щоб оновити профіль.</p>
      ) : (
        !user.canSubmitWish && (
          <p className="mt-4 text-label">
            Усі обов’язкові поля заповнено, але сервер ще не дозволив подання
            мрії.
          </p>
        )
      )}
      <form
        className="mt-10 rounded-[30px] bg-white p-5 sm:p-10"
        onChangeCapture={() => setNotice("")}
        onSubmit={handleSubmit((data) => {
          clearErrors();
          setNotice("");
          for (const [key, message] of [
            ["firstName", "Ім’я має містити щонайменше 2 літери."],
            ["lastName", "Прізвище має містити щонайменше 2 літери."],
          ] as const) {
            const value = data[key].trim();
            if (value && (value.match(/\p{L}/gu)?.length ?? 0) < 2) {
              setError(key, { message }, { shouldFocus: true });
              return;
            }
          }
          if (
            data.branchNumber.trim() &&
            (dirtyFields.branchNumber || dirtyFields.city) &&
            !data.city.trim()
          ) {
            setError(
              "city",
              { message: "Вкажіть населений пункт для цього відділення." },
              { shouldFocus: true },
            );
            return;
          }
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
              {photo ? "Змінити фото" : "Додати фото (необов’язково)"}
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
                "aria-invalid": Boolean(errors[name]),
                "aria-describedby": errors[name] ? `${name}-error` : undefined,
              };
              const options =
                type === "regions"
                  ? choices.data?.regions.filter(
                      ({ value }) => value !== "kyiv",
                    )
                  : type === "recipientCategories"
                    ? choices.data?.recipientCategories
                    : undefined;
              return (
                <label
                  htmlFor={name}
                  key={name}
                  className={`grid min-w-0 content-start gap-2 text-label ${name === "bio" ? "md:col-span-2" : ""}`}
                >
                  {label}
                  {type === "regions" || type === "recipientCategories" ? (
                    <Select
                      items={options}
                      disabled={!choices.data || save.isPending}
                      value={
                        type === "regions" && values[name] === "kyiv"
                          ? null
                          : values[name] || null
                      }
                      onValueChange={(value) => {
                        const next = value ?? "";
                        const changed =
                          type === "regions" && next !== (values.region ?? "");
                        setValue(name, next, { shouldDirty: true });
                        if (changed) {
                          setValue("city", "", { shouldDirty: true });
                          setValue("branchNumber", "", { shouldDirty: true });
                          setSelectedBranch(undefined);
                          clearErrors(["city", "branchNumber"]);
                        }
                        clearErrors(name);
                        setNotice("");
                      }}
                    >
                      <SelectTrigger {...props}>
                        <SelectValue
                          placeholder={
                            choices.isPending
                              ? "Завантажуємо…"
                              : type === "regions"
                                ? "Оберіть область"
                                : "Оберіть категорію"
                          }
                        />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value={null}>
                          {type === "regions" ? "Без області" : "Без категорії"}
                        </SelectItem>
                        {options?.map(({ value, label }) => (
                          <SelectItem key={value} value={value}>
                            {label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  ) : type === "textarea" ? (
                    <textarea
                      {...props}
                      {...register(name)}
                      rows={4}
                      maxLength={1000}
                      className="w-full resize-y rounded-[14px] border border-pine p-4 aria-invalid:border-berry"
                    />
                  ) : name === "city" || name === "branchNumber" ? (
                    <div className="relative">
                      <Input
                        {...props}
                        {...register(name, {
                          onChange: () => {
                            setSelectedBranch(undefined);
                            setOpenField(name);
                          },
                        })}
                        type="text"
                        autoComplete="new-password"
                        inputMode={
                          name === "branchNumber" ? "numeric" : undefined
                        }
                        maxLength={name === "branchNumber" ? 8 : 100}
                        placeholder={
                          name === "branchNumber"
                            ? "Наприклад, 12"
                            : "Почніть вводити місто"
                        }
                        pattern={
                          name === "branchNumber" ? "[1-9][0-9]*" : undefined
                        }
                        onFocus={() => setOpenField(name)}
                        onBlur={() => setOpenField(null)}
                        onKeyDown={(event) => {
                          if (event.key === "Escape") setOpenField(null);
                        }}
                      />
                      {name === "city" ? (
                        <SuggestionDropdown
                          open={
                            openField === "city" &&
                            (cityText.length >= 2 ||
                              (Boolean(values.region) &&
                                citySuggestions.length > 0))
                          }
                          isFetching={
                            citySuggestions.length === 0 &&
                            cityResults.isFetching
                          }
                          isError={
                            citySuggestions.length === 0 && cityResults.isError
                          }
                          items={citySuggestions.map((item) => ({
                            key: item.key,
                            label: item.city,
                            description: item.region || undefined,
                          }))}
                          onSelect={(key) => {
                            const picked = citySuggestions.find(
                              (item) => item.key === key,
                            );
                            if (!picked) return;
                            const changed =
                              normalizeCity(picked.city) !==
                              normalizeCity(cityText);
                            setValue("city", picked.city, {
                              shouldDirty: true,
                            });
                            if (!values.region) {
                              const nextRegion =
                                picked.regionValue ||
                                findRegionValue(picked.region);
                              if (nextRegion) {
                                setValue("region", nextRegion, {
                                  shouldDirty: true,
                                });
                              }
                            }
                            if (changed) {
                              setValue("branchNumber", "", {
                                shouldDirty: true,
                              });
                              setSelectedBranch(undefined);
                            }
                            clearErrors(["city", "branchNumber"]);
                            setOpenField(null);
                            setNotice("");
                          }}
                        />
                      ) : (
                        <SuggestionDropdown
                          open={
                            openField === "branchNumber" &&
                            branchQuery.length >= 2
                          }
                          isFetching={branchResults.isFetching}
                          isError={branchResults.isError}
                          items={branchSuggestions.map((item) => ({
                            key: item.id,
                            label: item.label,
                            description: cityText ? undefined : item.city,
                          }))}
                          onSelect={(key) => {
                            const picked = branchSuggestions.find(
                              (item) => item.id === key,
                            );
                            if (!picked) return;
                            setValue("city", picked.city, {
                              shouldDirty: true,
                            });
                            if (!values.region) {
                              const nextRegion = findRegionValue(picked.region);
                              if (nextRegion) {
                                setValue("region", nextRegion, {
                                  shouldDirty: true,
                                });
                              }
                            }
                            setValue("branchNumber", picked.number, {
                              shouldDirty: true,
                            });
                            setSelectedBranch(picked);
                            clearErrors(["city", "branchNumber"]);
                            setOpenField(null);
                            setNotice("");
                          }}
                        />
                      )}
                      {name === "branchNumber" && activeBranchLabel && (
                        <p className="mt-1.5 font-normal text-caption text-pine/70">
                          {activeBranchLabel}
                        </p>
                      )}
                    </div>
                  ) : (
                    <Input
                      {...props}
                      {...register(name)}
                      type={type}
                      readOnly={name === "email"}
                      minLength={
                        name === "firstName" || name === "lastName"
                          ? 2
                          : undefined
                      }
                      maxLength={type === "text" ? 50 : undefined}
                      placeholder={type === "tel" ? "+380671234567" : undefined}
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
            <Button disabled={save.isPending || !hasChanges} type="submit">
              {save.isPending ? "Зберігаємо…" : "Зберегти зміни"}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                reset(formValues(user));
                setSelectedBranch(undefined);
                setAvatar(undefined);
                setNotice("");
              }}
            >
              Скасувати
            </Button>
          </div>
          <div className="mt-6 flex flex-wrap gap-6 font-semibold underline underline-offset-4">
            {user.canSubmitWish && !hasChanges && (
              <Link href={routes.submitDream}>Подати мрію →</Link>
            )}
            <Link href={user.canSubmitWish ? routes.myDreams : routes.catalog}>
              {user.canSubmitWish ? "Мої мрії" : "Заповнити пізніше"}
            </Link>
          </div>
        </fieldset>
        <output className="mt-4 block text-label">{notice}</output>
      </form>
    </section>
  );
}
