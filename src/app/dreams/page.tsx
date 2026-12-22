import { DreamGrid } from "@/components/dreams/DreamCard";
export default function Catalog() {
  return (
    <main className="bg-white py-[80px]">
      <div className="page-container">
        <h1 className="mb-5 text-h2 sm:text-h1">Усі мрії</h1>

        <DreamGrid />
      </div>
    </main>
  );
}
