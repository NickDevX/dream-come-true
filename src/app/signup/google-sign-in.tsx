"use client";

import { GoogleLogin, GoogleOAuthProvider } from "@react-oauth/google";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { saveSession } from "@/lib/session";

const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
const challengeSchema = z.object({
  nonce: z.string().min(1),
  csrfToken: z.string().min(1),
});
const tokensSchema = z.object({
  access: z.string().min(1),
  refresh: z.string().min(1),
});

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

export function GoogleSignIn({
  apiUrl,
  onSignedIn,
}: {
  apiUrl: string | undefined;
  onSignedIn: () => void;
}) {
  const { container, buttonWidth, zoom } = useButtonWidth();
  const [failed, setFailed] = useState(false);

  const challenge = useQuery({
    queryKey: ["google-challenge", apiUrl],
    enabled: Boolean(apiUrl && clientId) && !failed,
    queryFn: async () => {
      const response = await fetch(`${apiUrl}/auth/google/challenge/`, {
        credentials: "include",
      });
      if (!response.ok) throw new Error();
      return challengeSchema.parse(await response.json());
    },
    retry: false,
    gcTime: 0,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  });

  const auth = useMutation({
    gcTime: 0,
    mutationFn: async (credential: string) => {
      if (!challenge.data || !apiUrl) throw new Error();
      const response = await fetch(`${apiUrl}/auth/google/`, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          "X-CSRFToken": challenge.data.csrfToken,
        },
        body: JSON.stringify({ credential }),
      });
      if (!response.ok) throw new Error();
      return tokensSchema.parse(await response.json());
    },
    onSuccess: (tokens) => {
      saveSession(tokens);
      onSignedIn();
    },
  });

  if (!clientId || !apiUrl) return null;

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
              Не вдалося увійти через Google.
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
