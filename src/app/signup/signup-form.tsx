"use client";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { ArrowRight, Check, MailCheck } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/ui/password-input";
import { DocumentLink } from "./document-link";
import { GoogleSignIn } from "./google-sign-in";
import { fields } from "./signup-fields";
import { type SignupData, signupSchema } from "./signup-schema";

const API_URL = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "");

export default function SignupForm() {
  const [signedIn, setSignedIn] = useState(false);
  const [registeredEmail, setRegisteredEmail] = useState("");
  const [notice, setNotice] = useState("");
  const {
    register,
    handleSubmit,
    setError,
    reset,
    formState: { errors },
  } = useForm<SignupData>({ resolver: zodResolver(signupSchema) });

  const signup = useMutation({
    mutationFn: async (newUser: SignupData) => {
      if (!API_URL) throw new Error("Не налаштовано NEXT_PUBLIC_API_URL.");

      const response = await fetch(`${API_URL}/auth/register/`, {
        method: "POST",
        body: JSON.stringify({
          fullName: newUser.name,
          email: newUser.email,
          password: newUser.password,
          confirmPassword: newUser.confirmation,
        }),
        headers: {
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) {
        throw new Error("Помилка реєстрації. Спробуйте пізніше.");
      }
    },
    onSuccess: (_, data) => {
      setRegisteredEmail(data.email);
      reset();
    },
    onError: (error) => {
      setError("root", { message: error.message });
    },
  });

  function submit(data: SignupData) {
    setNotice("");
    signup.mutate(data);
  }

  if (signedIn)
    return (
      <div className="grid gap-5">
        <h1 id="signup-title" className="text-h2">
          Ви увійшли через Google
        </h1>
        <Link href="/" className="underline underline-offset-4">
          На головну
        </Link>
      </div>
    );
  if (registeredEmail)
    return <RegisteredEmailComponent registeredEmail={registeredEmail} />;

  return (
    <>
      <h1
        id="signup-title"
        className="text-h2 leading-[44px] tracking-[-0.04em]"
      >
        Створіть акаунт
      </h1>
      <p className="mt-[22px] font-medium leading-[25px]">
        Щоб допомагати, цих даних достатньо. Профіль можна заповнити пізніше.
      </p>
      <form
        noValidate
        method="post"
        onSubmit={handleSubmit(submit)}
        className="mt-[34px] font-bold text-base leading-[22px]"
      >
        <GoogleSignIn apiUrl={API_URL} onSignedIn={() => setSignedIn(true)} />

        <div className="grid gap-[18px]">
          {fields.map(({ id, type, label, placeholder, autoComplete }) => {
            const props = {
              id,
              ...register(id),
              placeholder,
              autoComplete,
              required: true,
              "aria-invalid": !!errors[id],
              "aria-describedby": errors[id] ? `${id}-error` : undefined,
            };

            return (
              <div key={id}>
                <label className="mb-2.5 block" htmlFor={id}>
                  {label}
                </label>
                {type === "password" ? (
                  <PasswordInput {...props} />
                ) : (
                  <Input {...props} type={type} />
                )}

                {errors[id] && (
                  <p
                    className="mt-1 font-medium text-berry text-sm"
                    id={`${id}-error`}
                  >
                    {errors[id]?.message}
                  </p>
                )}
              </div>
            );
          })}
        </div>

        <div className="mt-[18px] flex items-start gap-3.5">
          <div className="relative shrink-0">
            <input
              id="consent"
              {...register("consent")}
              type="checkbox"
              required
              aria-invalid={!!errors.consent}
              aria-describedby={errors.consent ? "consent-error" : undefined}
              className="peer block size-6 cursor-pointer appearance-none rounded-md border border-pine checked:bg-pine focus-visible:ring-2 focus-visible:ring-honey aria-invalid:border-berry"
            />
            <Check
              aria-hidden="true"
              size={18}
              className="pointer-events-none absolute inset-0 m-auto hidden text-white peer-checked:block"
            />
          </div>

          <div>
            <label htmlFor="consent" className="cursor-pointer">
              Погоджуюся з
              <span className="sr-only">
                {" "}
                умовами та політикою конфіденційності
              </span>
            </label>{" "}
            <DocumentLink name="terms">умовами</DocumentLink> та{" "}
            <DocumentLink name="privacy">
              політикою конфіденційності
            </DocumentLink>
          </div>
        </div>

        {errors.consent && (
          <p id="consent-error" className="mt-1 font-medium text-berry text-sm">
            {errors.consent.message}
          </p>
        )}

        {errors.root && <p className="text-berry">{errors.root.message}</p>}

        <Button
          className="mt-6 w-full"
          type="submit"
          disabled={signup.isPending}
        >
          {signup.isPending ? "Реєстрація..." : "Створити акаунт"}
        </Button>

        <output className="not-empty:mt-4 block font-medium text-sm">
          {notice}
        </output>

        <p className="mt-[26px]">
          Вже маєте акаунт?{" "}
          <Button
            type="button"
            variant="link"
            className="gap-1 align-baseline hover:text-berry"
            onClick={() => setNotice("Вхід до акаунту ще не підключено.")}
          >
            Увійти <ArrowRight size={16} aria-hidden="true" />
          </Button>
        </p>
      </form>
    </>
  );
}

function RegisteredEmailComponent({
  registeredEmail,
}: {
  registeredEmail: string;
}) {
  return (
    <div aria-live="polite" className="grid gap-5">
      <MailCheck aria-hidden="true" size={48} className="text-berry" />
      <h1 id="signup-title" className="text-h2">
        Перевірте пошту
      </h1>
      <p>
        Акаунт створено. Щоб активувати його, відкрийте лист на{" "}
        <strong className="break-all">{registeredEmail}</strong> і перейдіть за
        посиланням.
      </p>
      <p className="text-label">Не бачите листа? Перевірте папку «Спам».</p>
      <Link className="underline underline-offset-4" href="/">
        На головну
      </Link>
    </div>
  );
}
