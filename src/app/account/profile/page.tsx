"use client";

import { LockKeyhole } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { routes } from "@/lib/routes";

const example = {
  firstName: "Олена",
  lastName: "Коваль",
  email: "olena@example.org",
  phone: "+380 00 000 00 00",
  birthday: "1998-07-12",
  category: "ВПО",
  city: "Львів",
  address: "вул. Прикладна, 1",
  branch: "№ 12",
  about: "Викладаю музику",
};
const fields = [
  ["firstName", "Ім’я", "text"],
  ["lastName", "Прізвище", "text"],
  ["email", "Електронна пошта", "email"],
  ["phone", "Телефон", "tel"],
  ["birthday", "Дата народження", "date"],
  ["category", "Категорія отримувача", "select"],
  ["city", "Населений пункт", "text"],
  ["address", "Адреса", "text"],
  ["branch", "Відділення Нової пошти", "text"],
  ["about", "Про себе • необов’язково", "text"],
] as const;
const categories = [
  "ВПО",
  "Людина поважного віку",
  "Дитина через законного представника",
];

export default function ProfilePage() {
  const [profile, setProfile] = useState(example);
  const [photo, setPhoto] = useState("");
  const [savedPhoto, setSavedPhoto] = useState("");
  const [notice, setNotice] = useState("");
  const upload = useRef<HTMLInputElement>(null);
  const { register, handleSubmit, reset, watch } = useForm({
    defaultValues: example,
  });
  const values = watch();
  const required = fields.filter(([key]) => key !== "about");
  const percent = Math.round(
    (100 * required.filter(([key]) => values[key]?.trim()).length) /
      required.length,
  );
  function avatar(src: string) {
    return (
      <span className="grid size-14 shrink-0 place-items-center overflow-hidden rounded-full bg-berry font-bold text-white">
        {src ? (
          <Image
            unoptimized
            src={src}
            width={56}
            height={56}
            alt="Фото профілю"
            className="size-full object-cover"
          />
        ) : (
          profile.firstName[0] + profile.lastName[0]
        )}
      </span>
    );
  }
  return (
    <main className="grid w-full items-start gap-8 px-4 py-8 text-pine sm:px-8 lg:grid-cols-[260px_1fr] lg:py-[50px] xl:grid-cols-[310px_1fr] xl:gap-14 xl:px-20">
      <aside className="rounded-[30px] bg-pine p-7 text-ivory lg:mt-2.5 lg:min-h-[560px]">
        {avatar(savedPhoto)}
        <h2 className="mt-6 break-words text-h3">
          {profile.firstName} {profile.lastName}
        </h2>
        <p className="mt-2 break-all text-caption">{profile.email}</p>
        <nav
          aria-label="Особистий кабінет"
          className="mt-8 flex flex-wrap gap-5 text-label lg:mt-16 lg:flex-col lg:gap-9"
        >
          <Link
            href={routes.profile}
            aria-current="page"
            className="text-honey"
          >
            Мій профіль
          </Link>
          {["Мої мрії", "Збережені", "Моя допомога"].map((label) => (
            <span key={label} aria-disabled="true" className="opacity-60">
              {label}
            </span>
          ))}
          <Link className="hover:underline" href={routes.home}>
            На головну
          </Link>
        </nav>
      </aside>
      <section className="min-w-0">
        <h1 className="text-h2 tracking-tight sm:text-h1">Мій профіль</h1>
        <p className="mt-8">
          Заповнено {percent}% · Демо без підключення до сервера
        </p>
        <progress
          aria-label="Заповнення профілю"
          max={100}
          value={percent}
          className="mt-6 block h-2 w-full overflow-hidden rounded-full accent-berry [&::-webkit-progress-bar]:bg-white [&::-webkit-progress-value]:bg-berry"
        />
        <form
          autoComplete="off"
          className="mt-10 rounded-[30px] bg-white p-5 sm:p-10"
          onChange={() => setNotice("")}
          onSubmit={handleSubmit((data) => {
            setProfile(data);
            setSavedPhoto(photo);
            reset(data);
            setNotice("Зміни збережено до виходу зі сторінки.");
          })}
        >
          <div className="flex flex-wrap items-center gap-6">
            {avatar(photo)}
            <input
              type="file"
              hidden
              ref={upload}
              accept="image/png,image/jpeg,image/webp"
              onChange={(event) => {
                const file = event.target.files?.[0];
                event.target.value = "";
                if (!file) return;
                if (
                  file.size > 5 * 1024 * 1024 ||
                  !["image/png", "image/jpeg", "image/webp"].includes(file.type)
                ) {
                  setNotice("Оберіть PNG, JPEG або WebP до 5 МБ.");
                  return;
                }
                const reader = new FileReader();
                reader.onload = () => setPhoto(String(reader.result));
                reader.onerror = () => setNotice("Не вдалося прочитати файл.");
                reader.readAsDataURL(file);
              }}
            />
            <Button
              type="button"
              variant="outline"
              onClick={() => upload.current?.click()}
            >
              Змінити фото
            </Button>
          </div>
          <div className="mt-10 grid gap-7 md:grid-cols-2">
            {fields.map(([name, label, type]) => (
              <label
                htmlFor={name}
                key={name}
                className="grid min-w-0 gap-2 text-label"
              >
                {label}
                {type === "select" ? (
                  <select
                    id={name}
                    {...register(name)}
                    className="h-[54px] w-full min-w-0 rounded-[14px] border border-pine bg-white px-4"
                  >
                    {categories.map((item) => (
                      <option key={item}>{item}</option>
                    ))}
                  </select>
                ) : (
                  <Input
                    type={type}
                    required={name !== "about"}
                    pattern={
                      type === "text" && name !== "about"
                        ? ".*\\S.*"
                        : undefined
                    }
                    id={name}
                    {...register(name)}
                  />
                )}
              </label>
            ))}
          </div>
          <p className="mt-8 text-label">{categories.join("  /  ")}</p>
          <div className="mt-8 flex gap-3 rounded-2xl bg-ivory p-5 text-base">
            <LockKeyhole className="shrink-0" />
            Телефон і дані доставки не відображатимуться в публічній картці.
          </div>
          <div className="mt-10 flex flex-wrap gap-4">
            <Button type="submit">Зберегти зміни</Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                reset(profile);
                setPhoto(savedPhoto);
                setNotice("");
              }}
            >
              Скасувати
            </Button>
          </div>
          <output className="mt-4 block text-label">{notice}</output>
        </form>
      </section>
    </main>
  );
}
