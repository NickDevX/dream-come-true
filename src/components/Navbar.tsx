"use client";

import { Heart, Menu, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { logout } from "@/lib/apiClient";
import { navigationLinks, routes } from "@/lib/routes";
import { useSession } from "@/lib/useAuthStore";
import { Button } from "./ui/button";

export default function Navbar() {
  const session = useSession();
  const [logoutError, setLogoutError] = useState(false);
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const nav = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!open) return;
    const desktop = window.matchMedia("(min-width: 1025px)");
    const close = () => setOpen(false);
    function outside(event: PointerEvent) {
      if (event.target instanceof Node && !nav.current?.contains(event.target))
        close();
    }
    desktop.addEventListener("change", close);
    document.addEventListener("pointerdown", outside);
    return () => {
      desktop.removeEventListener("change", close);
      document.removeEventListener("pointerdown", outside);
    };
  }, [open]);

  return (
    <nav
      ref={nav}
      onKeyDown={(event) => {
        if (open && event.key === "Escape") {
          setOpen(false);
          toggle.current?.focus();
        }
      }}
      aria-label="Головна навігація"
      className="bg-white text-pine"
    >
      <div className="navbar mx-auto flex max-w-[1440px] flex-wrap items-center justify-between px-4 py-3 font-semibold text-base sm:px-8 sm:py-4 xl:gap-20 xl:px-20 min-[1025px]:flex-nowrap min-[1025px]:gap-8">
        <Link
          href={routes.home}
          onClick={() => setOpen(false)}
          className="shrink-0"
        >
          <Image
            src="/logo.svg"
            alt="Dream Come True"
            loading="eager"
            width={64}
            height={67}
            className="h-auto w-12 sm:w-16"
          />
        </Link>
        <button
          ref={toggle}
          type="button"
          aria-expanded={open}
          aria-controls="navbar-links"
          aria-label={open ? "Закрити меню" : "Відкрити меню"}
          onClick={() => setOpen(!open)}
          className="group grid size-11 place-items-center rounded-full hover:bg-ivory focus-visible:ring-2 focus-visible:ring-honey min-[1025px]:hidden"
        >
          <Menu
            aria-hidden="true"
            className="col-start-1 row-start-1 transition-[rotate,opacity] duration-200 group-aria-expanded:rotate-90 group-aria-expanded:opacity-0 motion-reduce:transition-none"
          />
          <X
            aria-hidden="true"
            className="col-start-1 row-start-1 -rotate-90 opacity-0 transition-[rotate,opacity] duration-200 group-aria-expanded:rotate-0 group-aria-expanded:opacity-100 motion-reduce:transition-none"
          />
        </button>
        <div
          id="navbar-links"
          data-open={open}
          className="invisible grid w-full grid-rows-[0fr] opacity-0 transition-[grid-template-rows,opacity,visibility] duration-300 ease-in-out data-[open=true]:visible data-[open=true]:grid-rows-[1fr] data-[open=true]:opacity-100 motion-reduce:transition-none min-[1025px]:visible min-[1025px]:block min-[1025px]:flex-1 min-[1025px]:opacity-100 min-[1025px]:transition-none"
        >
          <div className="min-h-0 overflow-hidden min-[1025px]:overflow-visible">
            <div className="mt-3 flex flex-col border-pine/10 border-t pt-3 min-[1025px]:mt-0 min-[1025px]:flex-row min-[1025px]:items-center min-[1025px]:justify-between min-[1025px]:border-0 min-[1025px]:pt-0">
              <div className="flex flex-col xl:gap-[5vw] min-[1025px]:flex-row min-[1025px]:gap-6">
                {navigationLinks.map(({ href, label }) => (
                  <Link
                    key={href}
                    href={href}
                    onClick={() => setOpen(false)}
                    className="py-3 font-bold transition-colors hover:text-berry"
                  >
                    {label}
                  </Link>
                ))}
              </div>
              <Link
                href={routes.saved}
                onClick={() => setOpen(false)}
                className="flex items-center gap-2 py-3 font-bold transition-colors hover:text-berry xl:ml-10"
              >
                <Heart size={14} strokeWidth={1.75} aria-hidden="true" />
                Збережені
              </Link>
              <div className="mt-3 flex flex-col gap-3 sm:flex-row xl:gap-5 min-[1025px]:mt-0">
                {session ? (
                  <>
                    {" "}
                    <Link
                      href={routes.profile}
                      aria-label="Мій профіль"
                      onClick={() => setOpen(false)}
                      className="self-center text-label hover:underline"
                    >
                      Профіль
                    </Link>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={async () => {
                        setOpen(false);
                        setLogoutError(false);
                        try {
                          await logout();
                        } catch {
                          setLogoutError(true);
                        }
                      }}
                    >
                      Вийти
                    </Button>
                  </>
                ) : (
                  <Button
                    nativeButton={false}
                    render={<Link href={routes.signin} />}
                    onClick={() => setOpen(false)}
                    variant="outline"
                  >
                    Увійти
                  </Button>
                )}
                <Button
                  nativeButton={false}
                  render={<Link href={routes.submitDream} />}
                  onClick={() => setOpen(false)}
                >
                  Подати мрію
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
      {logoutError && !session && (
        <p role="alert" className="px-4 pb-3 text-center text-berry">
          Ви вийшли на цьому пристрої. Сервер не підтвердив відкликання токена.
        </p>
      )}
    </nav>
  );
}
