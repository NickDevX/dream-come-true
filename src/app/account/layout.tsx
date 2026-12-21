"use client";
import { useMutation } from "@tanstack/react-query";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { type ReactNode, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { useProfile } from "@/hooks/useProfile";
import { logout } from "@/lib/apiClient";
import { routes } from "@/lib/routes";
import { useSession } from "@/lib/useAuthStore";

const links = [
  [routes.profile, "Мій профіль"],
  [routes.myDreams, "Мої мрії"],
  [routes.saved, "Збережені"],
  [routes.help, "Моя допомога"],
] as const;

export default function AccountLayout({ children }: { children: ReactNode }) {
  const session = useSession();
  const router = useRouter();
  const pathname = usePathname();
  const { data: user, isError, refetch } = useProfile();
  const signout = useMutation({ mutationFn: logout, retry: false });
  const publicSaved = pathname === routes.saved;
  useEffect(() => {
    if (session === null && !publicSaved)
      router.replace(
        pathname === routes.submitDream && signout.isIdle
          ? routes.signup
          : routes.signin,
      );
  }, [router, session, pathname, signout.isIdle, publicSaved]);
  if (publicSaved && (!session || !user))
    return (
      <main className="mx-auto w-full gap-8 py-[80px] sm:px-8 xl:gap-20 xl:px-20">
        {children}
      </main>
    );
  if (!session)
    return (
      <main className="mx-auto w-full p-8">
        <output>Перевіряємо вхід…</output>
      </main>
    );
  const name =
    user &&
    ([user.firstName, user.lastName].filter(Boolean).join(" ") ||
      user.fullName ||
      user.email);
  const initials = name
    ?.split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
  return (
    <main className="grid w-full items-start gap-8 py-[80px] font-semibold text-base text-pine lg:grid-cols-[260px_minmax(0,1fr)] xl:grid-cols-[310px_minmax(0,1fr)] min-[1025px]:flex-nowrap">
      <aside className="rounded-[30px] bg-pine p-7 text-ivory lg:min-h-[560px]">
        {user ? (
          <>
            <span className="grid size-14 place-items-center overflow-hidden rounded-full bg-berry font-bold text-white">
              {user.avatar ? (
                <Image
                  unoptimized
                  src={user.avatar}
                  width={56}
                  height={56}
                  alt=""
                  className="size-full object-cover"
                />
              ) : (
                initials
              )}
            </span>
            <p className="mt-6 break-words text-h3">{name}</p>
            <p className="mt-2 break-all text-caption">{user.email}</p>
          </>
        ) : (
          <div className="h-28 rounded-xl bg-white/10 motion-safe:animate-pulse" />
        )}
        <nav
          aria-label="Особистий кабінет"
          className="mt-8 flex flex-wrap items-start gap-5 text-label lg:mt-16 lg:flex-col lg:gap-9"
        >
          {links.map(([href, label]) => (
            <Link
              key={href}
              href={href}
              aria-current={pathname === href ? "page" : undefined}
              className="hover:underline aria-[current=page]:text-honey"
            >
              {label}
            </Link>
          ))}
          <button
            type="button"
            className="cursor-pointer hover:underline disabled:opacity-60"
            disabled={signout.isPending}
            onClick={() => signout.mutate()}
          >
            {signout.isPending ? "Виходимо…" : "Вийти"}
          </button>
        </nav>
        {signout.isError && (
          <p role="alert" className="mt-3">
            Не вдалося вийти. Спробуйте ще раз.
          </p>
        )}
      </aside>
      <div className="min-w-0">
        {isError && !user ? (
          <div role="alert">
            Не вдалося завантажити профіль.{" "}
            <Button onClick={() => void refetch()}>Повторити</Button>
          </div>
        ) : user ? (
          children
        ) : (
          <div
            aria-hidden="true"
            className="h-96 rounded-[30px] bg-white motion-safe:animate-pulse"
          />
        )}
      </div>
    </main>
  );
}
