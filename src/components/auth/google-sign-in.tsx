"use client";

import { GoogleLogin, GoogleOAuthProvider } from "@react-oauth/google";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { ApiError, apiClient } from "@/lib/apiClient";
import { apiRoutes, routes } from "@/lib/routes";
import { saveSession, useSession } from "@/lib/useAuthStore";
import { challengeSchema, tokensSchema } from "@/schemas/auth-schema";

const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;

function useButtonWidth() {
  const container = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);

  useEffect(() => {
    const element = container.current;

    if (!element) return;
    const observer = new ResizeObserver(([entry]) => {
      setWidth(Math.floor(entry.contentRect.width));
    });

    observer.observe(element);

    return () => observer.disconnect();
  }, []);

  const buttonWidth = Math.min(width, 400);

  return {
    container,
    buttonWidth,
    zoom: buttonWidth ? width / buttonWidth : 1,
  };
}

function getGoogleErrorDetail(
  data: Record<string, unknown>,
): string | undefined {
  const credential = data.credential;
  if (typeof credential === "string") return credential;
  if (Array.isArray(credential) && typeof credential[0] === "string") {
    return credential[0];
  }
  return typeof data.detail === "string" ? data.detail : undefined;
}

export function GoogleSignIn() {
  const session = useSession();
  const router = useRouter();
  const { container, buttonWidth, zoom } = useButtonWidth();
  const [failed, setFailed] = useState(false);

  const challenge = useQuery({
    queryKey: ["google-challenge"],
    enabled: session !== undefined && Boolean(clientId) && !failed,
    queryFn: async () => {
      const response = await apiClient(apiRoutes.googleChallenge, {
        cache: "no-store",
      });

      return challengeSchema.parse(response);
    },
    retry: false,
    gcTime: 0,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  });

  const auth = useMutation({
    gcTime: 0,
    mutationFn: async (credential: string) => {
      if (!challenge.data) throw new Error();
      const response = await apiClient(apiRoutes.google, {
        method: "POST",
        headers: {
          "X-CSRFToken": challenge.data.csrfToken,
        },
        body: JSON.stringify({ credential }),
      });
      return tokensSchema.parse(response);
    },
    onSuccess: (tokens) => {
      saveSession(tokens);
      router.replace(routes.home);
    },
  });

  if (!clientId) return null;

  const error = auth.error ?? challenge.error;
  let message = "Не вдалося увійти через Google.";
  if (error instanceof ApiError) {
    const raw = getGoogleErrorDetail(error.data);
    if (error.status === 503) {
      message =
        "Вхід через Google тимчасово недоступний. Спробуйте пізніше або увійдіть через пошту.";
    } else if (raw === "User account is inactive.") {
      message = "Акаунт неактивний. Перевірте лист для підтвердження пошти.";
    } else if (raw === "Use your existing sign-in method first.") {
      message =
        "Ця пошта вже зареєстрована. Увійдіть за допомогою пошти й пароля.";
    } else if (raw === "Additional email verification is required.") {
      message = "Для цієї пошти зареєструйтеся або увійдіть через email.";
    } else if (raw === "Invalid Google login session.") {
      message = "Сесія входу через Google застаріла. Спробуйте ще раз.";
    } else if (raw === "Invalid Google account name.") {
      message = "Некоректне ім’я в профілі Google. Спробуйте вхід через пошту.";
    } else if (error.status === 403) {
      message =
        "Сервер відхилив вхід (403). Перевірте, чи дозволені файли cookie для цього сайту.";
    }
  } else if (error instanceof TypeError) {
    message = "Не вдалося з’єднатися із сервером. Перевірте підключення.";
  }

  function retry() {
    setFailed(false);
    auth.reset();
    void challenge.refetch();
  }

  return (
    <>
      <div
        ref={container}
        className="flex min-h-[54px] w-full min-w-0 flex-col items-center justify-center gap-2 text-center font-medium text-sm"
      >
        {challenge.isFetching || auth.isPending ? (
          <span>{auth.isPending ? "Входимо…" : "Завантажуємо Google…"}</span>
        ) : failed || challenge.isError || auth.isError ? (
          <>
            <p role="alert" className="text-berry">
              {message}
            </p>
            <Button
              type="button"
              variant="link"
              className="underline underline-offset-4"
              onClick={retry}
            >
              Спробувати ще раз
            </Button>
          </>
        ) : (
          challenge.data &&
          buttonWidth > 0 && (
            <GoogleOAuthProvider
              clientId={clientId}
              locale="uk"
              onScriptLoadError={() => setFailed(true)}
            >
              <GoogleLogin
                key={challenge.data.nonce}
                width={buttonWidth}
                containerProps={{ style: { zoom, width: buttonWidth } }}
                nonce={challenge.data.nonce}
                shape="pill"
                size="large"
                text="continue_with"
                theme="outline"
                onSuccess={({ credential }) => {
                  if (credential) auth.mutate(credential);
                  else setFailed(true);
                }}
                onError={() => setFailed(true)}
              />
            </GoogleOAuthProvider>
          )
        )}
      </div>
      <p className="my-5 flex items-center gap-4 text-center font-medium text-sm before:h-px before:flex-1 before:bg-pine/15 after:h-px after:flex-1 after:bg-pine/15">
        або через пошту
      </p>
    </>
  );
}
