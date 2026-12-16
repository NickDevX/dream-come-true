import type { Metadata } from "next";
import Image from "next/image";
import SignupForm from "./signup-form";

export const metadata: Metadata = {
  title: "Створіть акаунт | Dream Come True",
  description:
    "Зареєструйтеся, щоб допомагати іншим і ділитися власними мріями.",
};

export default function SignUpPage() {
  return (
    <main className="mx-auto grid w-full flex-0 items-start gap-6 px-4 py-6 sm:max-w-3xl sm:px-8 sm:py-10 lg:max-w-none lg:grid-cols-[600fr_668fr] lg:items-stretch lg:gap-[3.056vw] lg:px-[4.444%] lg:pt-12 lg:pb-14 min-[1440px]:gap-11">
      <aside className="hidden rounded-[40px] bg-pine px-[9%] pt-[54px] pb-14 text-white lg:block">
        <Image
          src="/signup-portrait.png"
          alt="Хлопчик малює гірський краєвид аквареллю"
          width={960}
          height={1200}
          loading="eager"
          sizes="(min-width: 1440px) 480px, 34vw"
          className="mx-auto h-auto w-[97.56%]"
        />
        <p className="mt-12 text-honey text-script">Від людини до людини</p>
        <p className="mt-7 text-h3 leading-[1.375] tracking-[-0.03em]">
          Один акаунт для власних мрій
          <br /> і для допомоги іншим.
        </p>
      </aside>

      <section
        aria-labelledby="signup-title"
        className="min-w-0 rounded-[26px] bg-white px-5 py-8 sm:rounded-[40px] sm:px-[10.48%] sm:pt-12 sm:pb-[52px]"
      >
        <h1
          id="signup-title"
          className="text-h2 leading-[44px] tracking-[-0.04em]"
        >
          Створіть акаунт
        </h1>
        <p className="mt-[22px] font-medium leading-[25px]">
          Щоб допомагати, цих даних достатньо. Профіль можна заповнити пізніше.
        </p>
        <SignupForm />
      </section>
    </main>
  );
}
