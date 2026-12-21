"use client";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { GoogleSignIn } from "@/components/auth/google-sign-in";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/ui/password-input";
import { ApiError, apiClient } from "@/lib/apiClient";
import { apiRoutes, routes } from "@/lib/routes";
import { saveSession, useSession } from "@/lib/useAuthStore";
import { tokensSchema } from "@/schemas/auth-schema";
import { fields } from "./signin-fields";
import { type SigninData, signinSchema } from "./signin-schema";

export default function SigninForm() {
  const session = useSession();
  const router = useRouter();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<SigninData>({ resolver: zodResolver(signinSchema) });

  const signin = useMutation({
    gcTime: 0,
    mutationFn: async (user: SigninData) => {
      const response = await apiClient(apiRoutes.login, {
        method: "POST",
        body: JSON.stringify(user),
      });
      return tokensSchema.parse(response);
    },
    onSuccess: (tokens) => {
      saveSession(tokens);
      router.replace(routes.home);
    },
    onError: (error) => {
      const message =
        error instanceof ApiError && error.status === 401
          ? "Перевірте пошту й пароль та переконайтеся, що акаунт активовано."
          : "Не вдалося увійти. Спробуйте пізніше.";
      setError("root", { message });
    },
  });

  return (
    <>
      <h1
        id="signin-title"
        className="text-h2 leading-[44px] tracking-[-0.04em]"
      >
        Раді бачити вас
      </h1>
      <p className="mt-[22px] font-medium leading-[25px]">
        Увійдіть, щоб переглянути свої мрії та допомогу.
      </p>
      <form
        noValidate
        method="post"
        onSubmit={handleSubmit((data) => signin.mutate(data))}
        className="mt-[34px] font-bold text-base leading-[22px]"
      >
        <GoogleSignIn />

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

        <Link
          href={routes.forgotPassword}
          className="mt-4 block text-right underline"
        >
          Забули пароль?
        </Link>
        {errors.root && (
          <p role="alert" className="text-berry">
            {errors.root.message}
          </p>
        )}

        <Button
          className="mt-6 w-full"
          type="submit"
          disabled={session === undefined || signin.isPending}
        >
          {signin.isPending ? "Входимо…" : "Увійти"}
        </Button>

        <p className="mt-[26px]">
          Не маєте акаунта?{" "}
          <Button
            variant="link"
            className="gap-1 align-baseline hover:text-berry"
            nativeButton={false}
            render={<Link href={routes.signup} />}
          >
            Зареєструватися <ArrowRight size={16} aria-hidden="true" />
          </Button>
        </p>
      </form>
    </>
  );
}
