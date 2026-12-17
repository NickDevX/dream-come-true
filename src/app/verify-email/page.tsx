"use client";

import { useMutation } from "@tanstack/react-query";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { Button } from "@/components/ui/button";

function Verification() {
  const token = useSearchParams().get("token");
  const verify = useMutation({
    mutationFn: async () => {
      const base = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "");
      if (!base || !token) throw new Error();
      const response = await fetch(`${base}/auth/verify-email/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token }),
      });
      if (response.status === 400)
        throw new Error("Посилання недійсне, прострочене або вже використане.");
      if (!response.ok) throw new Error();
    },
  });
  return (
    <main className="mx-auto my-12 grid w-full max-w-xl gap-6 rounded-[32px] bg-white p-8">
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
              {verify.error.message ||
                "Не вдалося підтвердити пошту. Спробуйте пізніше."}
            </p>
          )}
        </>
      )}
      <Link href="/" className="underline underline-offset-4">
        На головну
      </Link>
    </main>
  );
}
export default function VerifyEmailPage() {
  return (
    <Suspense fallback={<p>Завантаження…</p>}>
      <Verification />
    </Suspense>
  );
}
