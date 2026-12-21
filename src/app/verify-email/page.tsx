"use client";

import { useMutation } from "@tanstack/react-query";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { Button } from "@/components/ui/button";

import { ApiError, apiClient } from "@/lib/apiClient";
import { apiRoutes, routes } from "@/lib/routes";

function Verification({ token }: { token: string | null }) {
  const verify = useMutation({
    mutationFn: () =>
      apiClient(apiRoutes.verifyEmail, {
        method: "POST",
        body: JSON.stringify({ token }),
      }),
  });

  return (
    <main className="page-container my-12">
      <div className="mx-auto grid w-full max-w-xl gap-6 rounded-[32px] bg-white p-8">
        <h1 className="text-h2">
          {verify.isSuccess ? "Пошту підтверджено" : "Підтвердження пошти"}
        </h1>
        {verify.isSuccess ? (
          <p aria-live="polite">Акаунт активовано. Тепер ви можете увійти.</p>
        ) : !token ? (
          <p>Відкрийте повне посилання з листа для підтвердження пошти.</p>
        ) : (
          <>
            <p>Підтвердьте свою електронну адресу, щоб активувати акаунт.</p>
            <Button disabled={verify.isPending} onClick={() => verify.mutate()}>
              {verify.isPending ? "Підтверджуємо…" : "Підтвердити пошту"}
            </Button>
            {verify.isError && (
              <p role="alert" className="text-berry">
                {verify.error instanceof ApiError && verify.error.status === 400
                  ? "Посилання недійсне, прострочене або вже використане."
                  : "Не вдалося підтвердити пошту. Спробуйте пізніше."}
              </p>
            )}
          </>
        )}
        <Link
          href={verify.isSuccess ? routes.signin : routes.home}
          className="underline underline-offset-4"
        >
          {verify.isSuccess ? "Увійти" : "На головну"}
        </Link>
      </div>
    </main>
  );
}

function VerificationFromLink() {
  const token = useSearchParams().get("token");
  return <Verification key={token} token={token} />;
}

export default function VerifyEmailPage() {
  return (
    <Suspense fallback={<p>Завантаження…</p>}>
      <VerificationFromLink />
    </Suspense>
  );
}
