import Link from "next/link";
import { Photo } from "@/components/home/photo";
import { buttonVariants } from "@/components/ui/button";
import { type Dream, dreams } from "@/lib/dreams";
import { routes } from "@/lib/routes";
import { SaveDream } from "./SaveDream";

export function DreamCard({ dream }: { dream: Dream }) {
  const { id, person, title, text, price, badge } = dream;
  return (
    <article className="relative flex min-w-0 flex-col">
      <Link
        href={routes.dream(id)}
        aria-label={title}
        className="rounded-3xl focus-visible:ring-2 focus-visible:ring-honey"
      >
        <Photo name={id} style="aspect-[420/230] rounded-3xl" />
        <span className="absolute top-5 left-4 rounded-full bg-honey px-5 py-2 text-label">
          {badge}
        </span>
      </Link>
      <SaveDream dream={dream} compact />
      <div className="flex flex-1 flex-col px-5 pt-5 md:min-h-[252px]">
        <p className="text-berry text-caption">{person}</p>
        <h3 className="mt-3.5">
          <Link href={routes.dream(id)} className="hover:underline">
            {title}
          </Link>
        </h3>
        <p className="mt-3 pb-6 leading-[1.4]">{text}</p>
        <div className="mt-auto flex flex-wrap items-center justify-between gap-2">
          <strong className="text-h3">{price}</strong>
          <Link
            href={routes.dream(id)}
            aria-label={`До мрії — ${title}`}
            className={buttonVariants({ variant: "secondary" })}
          >
            До мрії →
          </Link>
        </div>
      </div>
    </article>
  );
}

export function DreamGrid() {
  return (
    <div className="mt-10 grid gap-8 md:grid-cols-3 md:gap-2.5">
      {dreams.map((dream) => (
        <DreamCard key={dream.id} dream={dream} />
      ))}
    </div>
  );
}
