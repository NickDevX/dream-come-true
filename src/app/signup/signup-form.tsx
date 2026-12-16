"use client";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight, Check } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/ui/password-input";
import { DocumentLink } from "./document-link";
import { fields } from "./signup-fields";
import { type SignupData, signupSchema } from "./signup-schema";

export default function SignupForm() {
  const [notice, setNotice] = useState("");
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SignupData>({ resolver: zodResolver(signupSchema) });

  function submit() {
    setNotice(
      "Форму заповнено правильно. Це попередній перегляд, акаунт не створено.",
    );
  }

  return (
    <form
      noValidate
      method="post"
      onSubmit={handleSubmit(submit, () => setNotice(""))}
      onChange={() => setNotice("")}
      className="mt-[34px] font-bold text-base leading-[22px]"
    >
      <Button
        type="button"
        variant="outline"
        className="w-full gap-5 px-3"
        onClick={() => setNotice("Реєстрація через Google ще не підключена.")}
      >
        <span aria-hidden="true">G</span> Продовжити з Google
      </Button>

      <p className="mt-4 mb-5 text-center font-medium text-sm">
        або через пошту
      </p>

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
          <DocumentLink name="privacy">політикою конфіденційності</DocumentLink>
        </div>
      </div>

      {errors.consent && (
        <p id="consent-error" className="mt-1 font-medium text-berry text-sm">
          {errors.consent.message}
        </p>
      )}

      <Button className="mt-6 w-full" type="submit" disabled={isSubmitting}>
        Створити акаунт
      </Button>

      <output className="not-empty:mt-4 block font-medium text-sm">
        {notice}
      </output>

      <p className="mt-[26px]">
        Вже маєте акаунт?{" "}
        <button
          type="button"
          className="inline-flex items-center gap-1 hover:text-berry"
          onClick={() => setNotice("Вхід до акаунту ще не підключено.")}
        >
          Увійти <ArrowRight size={16} aria-hidden="true" />
        </button>
      </p>
    </form>
  );
}
