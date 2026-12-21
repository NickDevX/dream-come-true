import { DreamGrid } from "@/components/dreams/DreamCard";
import { StaticNotice } from "@/components/StaticNotice";
export default function Catalog() {
  return (
    <main className="w-full bg-white px-4 py-12 sm:px-8 xl:px-20">
      <h1 className="mb-5 text-h2 sm:text-h1">Усі мрії</h1>
      <StaticNotice />
      <DreamGrid />
    </main>
  );
}
