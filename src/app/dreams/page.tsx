import { Suspense } from "react";
import { CatalogDreamGrid } from "@/components/dreams/DreamCard";

export default function Catalog() {
  return (
    <main className="section-y bg-ivory">
      <div className="page-container">
        <div className="flex flex-wrap items-baseline justify-between gap-4">
          <h1 className="text-h2 tracking-tight sm:text-h1">
            Знайдіть свою історію
          </h1>
          <p className="font-bold font-script text-[34px] text-berry leading-[1.2]">
            Мрії поруч
          </p>
        </div>

        <Suspense
          fallback={<output className="mt-10 block">Завантажуємо мрії…</output>}
        >
          <CatalogDreamGrid />
        </Suspense>
      </div>
    </main>
  );
}
