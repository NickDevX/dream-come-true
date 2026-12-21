import Image from "next/image";
import type { ReactNode } from "react";

type Props = {
  children: ReactNode;
  titleId?: string;
  recovery?: boolean;
};

export function AuthLayout({ children, titleId, recovery = false }: Props) {
  return (
    <main className="mx-auto grid w-full gap-6 px-4 py-6 sm:px-8 sm:py-10 lg:grid-cols-[600fr_668fr] lg:pt-12 lg:pb-14 xl:gap-11 xl:px-16">
      <aside className="hidden rounded-[40px] bg-pine px-[9%] pt-[54px] pb-14 text-white lg:block">
        {recovery ? (
          <div className="relative mx-auto aspect-[480/460] w-[97.56%] overflow-hidden rounded-[45%]">
            <Image
              src="/home-1.webp"
              alt=""
              fill
              loading="eager"
              sizes="(min-width: 1440px) 480px, 34vw"
              className="object-cover"
            />
          </div>
        ) : (
          <Image
            src="/signup-portrait.png"
            alt="Хлопчик малює гірський краєвид аквареллю"
            width={960}
            height={1200}
            loading="eager"
            sizes="(min-width: 1440px) 480px, 34vw"
            className="mx-auto h-auto w-[97.56%]"
          />
        )}
        <p className="mt-12 text-honey text-script">Від людини до людини</p>
        <p className="mt-7 text-h3 leading-[1.375] tracking-[-0.03em]">
          Один акаунт для власних мрій
          <br /> і для допомоги іншим.
        </p>
      </aside>
      <section
        aria-labelledby={titleId}
        className="min-w-0 rounded-[26px] bg-white px-5 py-8 sm:rounded-[40px] sm:px-[10.48%] sm:pt-12 sm:pb-[52px]"
      >
        {children}
      </section>
    </main>
  );
}
