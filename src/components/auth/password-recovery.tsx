"use client";
import { useMutation } from "@tanstack/react-query";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { passwordRegex } from "@/app/signup/signup-schema";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/ui/password-input";
import { ApiError, apiClient } from "@/lib/apiClient";
import { apiRoutes, routes } from "@/lib/routes";
import { AuthLayout } from "./auth-layout";

const messages = {
  forgot: [
    "Забули пароль?",
    "Вкажіть пошту, яку використовували під час реєстрації.",
  ],
  sent: [
    "Перевірте пошту",
    "Якщо акаунт існує, ви отримаєте лист із посиланням для відновлення пароля.",
  ],
  reset: ["Новий пароль", "Створіть новий пароль для вашого акаунту."],
  success: ["Пароль оновлено", "Тепер можна увійти з новим паролем."],
  expired: [
    "Посилання недійсне",
    "Строк дії минув або посилання вже використали. Запросіть новий лист.",
  ],
} as const;

const inboxes = new Map([
  ["gmail.com", "https://mail.google.com/mail/u/0/#inbox"],
  ["ukr.net", "https://mail.ukr.net/"],
  ["outlook.com", "https://outlook.live.com/mail/"],
  ["hotmail.com", "https://outlook.live.com/mail/"],
  ["icloud.com", "https://www.icloud.com/mail/"],
  ["yahoo.com", "https://mail.yahoo.com/"],
]);

type Fields = { email: string; password: string; confirmPassword: string };
export default function PasswordRecovery({
  link,
}: {
  link?: { uid: string; token: string };
}) {
  const invalid = link && (!link.uid || !link.token);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<Fields>();
  const mutation = useMutation({
    gcTime: 0,
    mutationFn: (data: Fields) =>
      apiClient(link ? apiRoutes.confirmPassword : apiRoutes.resetPassword, {
        method: "POST",
        body: JSON.stringify(
          link
            ? {
                ...link,
                password: data.password,
                confirmPassword: data.confirmPassword,
              }
            : { email: data.email.trim() },
        ),
      }),
    onSuccess: () => reset(),
  });
  const error = mutation.error;
  const badLink =
    invalid ||
    (error instanceof ApiError && (error.data.token || error.data.uid) != null);
  const sent = mutation.isSuccess && !link;
  const inbox = sent
    ? inboxes.get(mutation.variables.email.trim().toLowerCase().split("@")[1])
    : undefined;
  const formState = link ? "reset" : "forgot";
  const successState = link ? "success" : "sent";
  const state = badLink
    ? "expired"
    : mutation.isSuccess
      ? successState
      : formState;
  const [title, description] = messages[state];
  return (
    <AuthLayout recovery titleId="recovery-title">
      <div aria-live="polite">
        <h1
          id="recovery-title"
          className="text-h2 leading-[44px] tracking-[-0.04em]"
        >
          {title}
        </h1>
        <p className="mt-[22px] min-h-[50px] font-medium leading-[25px]">
          {description}
        </p>
      </div>
      <div className="mt-[34px] font-bold text-base leading-[22px]">
        {inbox ? (
          <a
            href={inbox}
            target="_blank"
            rel="noopener noreferrer"
            className={buttonVariants({ className: "w-full px-3" })}
          >
            Відкрити пошту
          </a>
        ) : badLink || mutation.isSuccess ? (
          <Link
            className={buttonVariants({ className: "w-full px-3" })}
            href={badLink ? routes.forgotPassword : routes.signin}
          >
            {badLink ? "Запросити новий лист" : "Увійти"}
          </Link>
        ) : (
          <form
            method="post"
            className="grid gap-2.5"
            onSubmit={handleSubmit((data) => mutation.mutate(data))}
          >
            {link ? (
              <>
                <label htmlFor="password">Новий пароль</label>
                <PasswordInput
                  required
                  id="password"
                  placeholder="••••••••••"
                  aria-invalid={!!errors.password}
                  autoComplete="new-password"
                  minLength={8}
                  maxLength={128}
                  {...register("password", {
                    minLength: { value: 8, message: "Мінімум 8 символів." },
                    maxLength: {
                      value: 128,
                      message: "Максимум 128 символів.",
                    },
                    pattern: {
                      value: passwordRegex,
                      message:
                        "Додайте велику й малу латинські літери, цифру та спецсимвол.",
                    },
                  })}
                />
                {errors.password && (
                  <p role="alert" className="font-medium text-berry text-sm">
                    {errors.password.message}
                  </p>
                )}
                <label className="mt-2" htmlFor="confirmPassword">
                  Повторіть пароль
                </label>
                <PasswordInput
                  required
                  id="confirmPassword"
                  placeholder="••••••••••"
                  aria-invalid={!!errors.confirmPassword}
                  autoComplete="new-password"
                  {...register("confirmPassword", {
                    validate: (value, values) =>
                      value === values.password || "Паролі не збігаються.",
                  })}
                />
                {errors.confirmPassword && (
                  <p role="alert" className="font-medium text-berry text-sm">
                    {errors.confirmPassword.message}
                  </p>
                )}
              </>
            ) : (
              <>
                <label htmlFor="email">Електронна пошта</label>
                <Input
                  id="email"
                  placeholder="olena@example.org"
                  type="email"
                  autoComplete="email"
                  required
                  {...register("email")}
                />
              </>
            )}
            {error && (
              <p role="alert" className="text-berry">
                {error instanceof ApiError && error.status === 429
                  ? "Забагато спроб. Зачекайте й повторіть спробу."
                  : error instanceof ApiError && Boolean(error.data.password)
                    ? "Оберіть складніший пароль із великою та малою літерами, цифрою та спецсимволом."
                    : "Запит не вдався. Спробуйте ще раз."}
              </p>
            )}
            <Button
              className="mt-2 w-full px-3"
              type="submit"
              disabled={mutation.isPending}
            >
              {mutation.isPending
                ? "Надсилаємо…"
                : link
                  ? "Зберегти пароль"
                  : "Надіслати посилання"}
            </Button>
          </form>
        )}
        <div className="mt-[26px]">
          {sent ? (
            <button
              className="cursor-pointer hover:text-berry"
              type="button"
              onClick={() => mutation.reset()}
            >
              Надіслати ще раз
            </button>
          ) : (
            <Link
              className="hover:text-berry"
              href={badLink || mutation.isSuccess ? routes.home : routes.signin}
            >
              {badLink || mutation.isSuccess
                ? "На головну"
                : "Повернутися до входу"}
            </Link>
          )}
        </div>
      </div>
    </AuthLayout>
  );
}
