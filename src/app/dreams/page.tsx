import { DreamGrid } from "@/components/dreams/DreamCard";

export default function Catalog() {
  return (
    <main className="bg-ivory py-12 sm:py-16">
      <div className="page-container">
        <div className="flex flex-wrap items-baseline justify-between gap-4">
          <h1 className="text-h2 tracking-tight sm:text-h1">
            Знайдіть свою історію
          </h1>
          <p className="font-bold font-script text-[34px] text-berry leading-[1.2]">
            Мрії поруч
          </p>
        </div>

        <DreamGrid />
      </div>
    </main>
  );
}
