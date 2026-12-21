import Link from "next/link";
import { Button } from "@/components/ui/button";
import { routes } from "@/lib/routes";
import { Photo } from "./photo";

export default function Hero() {
  return (
    <section>
      <div className="page-container grid gap-8 py-[80px] lg:min-h-[580px] lg:grid-cols-[1fr_49.375%] lg:gap-0">
        <div className="pt-3">
          <p className="text-berry text-script">Від людини до людини</p>
          <h1 className="mt-7 font-display font-medium text-[clamp(2.6rem,5.3vw,4.75rem)] leading-[1.21] tracking-[-0.04em]">
            Мрія шукає
            <br />
            <span className="text-berry">свою людину</span>
          </h1>
          <p className="leazzding-[1.4] mt-10 max-w-[460px]">
            Оберіть історію, яка вам близька. Щоб допомогти, достатньо
            електронної пошти.
          </p>
          <div className="mt-14 flex flex-wrap gap-3.5">
            <Button
              variant="secondary"
              nativeButton={false}
              render={<Link href={routes.dreams}>Знайти мрію →</Link>}
            />
            <Button
              variant="outline"
              nativeButton={false}
              render={
                <Link href={routes.submitDream}> Подати свою мрію →</Link>
              }
            />
          </div>
        </div>
        <div className="grid aspect-[632/472] grid-cols-[304fr_310fr] grid-rows-2 gap-[2.85%] gap-y-[3.81%]">
          <Photo
            name="signup-portrait"
            style="row-span-2 rounded-full"
            loading="eager"
            fetchPriority="high"
          />
          <Photo
            name="home-1"
            style="rounded-[34px]"
            loading="eager"
            fetchPriority="high"
          />
          <Photo
            name="home-2"
            style="rounded-[34px]"
            loading="eager"
            fetchPriority="high"
          />
        </div>
      </div>
    </section>
  );
}
