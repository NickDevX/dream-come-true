import { Heart } from "lucide-react";
import Link from "next/link";
import { Button, buttonVariants } from "@/components/ui/button";
import { routes } from "@/lib/routes";

import { Photo } from "./photo";

const dreams = [
  [
    "Марко, 10 років   /   Дитина",
    "Набір акварелей",
    "Хочу малювати річку й наш дім, щоб надіслати малюнок татові.",
    "850 ₴",
    "Подарунок",
  ],
  [
    "Ганна, 72 роки   /   Поважний вік",
    "Кишенькове радіо",
    "Зранку слухаю новини, а в неділю чекаю на улюблені пісні.",
    "1 200 ₴",
    "Подарунок",
  ],
  [
    "Олена, 28 років   /   ВПО",
    "Акустична гітара",
    "Після переїзду хочу знову вчити дітей грати на гітарі.",
    "4 500 ₴",
    "Банка mono",
  ],
];
const photos = ["paint", "radio", "guitar"];

export default function WaitingDreams() {
  return (
    <section id="dreams" className="bg-white pt-[54px] pb-[106px]">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="tracking-[-0.04em] sm:text-h1">Мрії, що чекають</h2>
        <Button
          variant="outline"
          nativeButton={false}
          render={<Link href={routes.dreams}>Усі мрії →</Link>}
        />
      </div>

      <div className="mt-10 grid gap-8 md:grid-cols-3 md:gap-2.5">
        {dreams.map(([person, title, text, price, badge], i) => (
          <article key={title} className="relative flex flex-col">
            <Photo name={photos[i]} style="aspect-[420/230] rounded-3xl" />
            <span className="absolute top-5 left-4 rounded-full bg-honey px-5 py-2 text-label lg:w-[194px]">
              {badge}
            </span>

            <span className="absolute top-4 right-4 grid size-12 place-items-center rounded-full bg-white">
              <Heart size={18} />
            </span>
            <div className="flex flex-1 flex-col px-6 pt-5 md:min-h-[252px]">
              <p className="text-berry text-caption">{person}</p>
              <h3 className="mt-3.5">{title}</h3>
              <p className="mt-3 pb-6 leading-[1.4]">{text}</p>
              <div className="mt-auto flex flex-wrap items-center justify-between gap-2">
                <strong className="text-h3">{price}</strong>
                <span className={buttonVariants({ variant: "secondary" })}>
                  До мрії →
                </span>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
