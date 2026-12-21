import { DreamGrid } from "@/components/dreams/DreamCard";
import { StaticNotice } from "@/components/StaticNotice";
export default function Catalog() {
  return (
    <main className="bg-white py-12">
      <div className="page-container">
        <h1 className="mb-5 text-h2 sm:text-h1">Усі мрії</h1>
        <StaticNotice />
        <DreamGrid />
      </div>
    </main>
  );
}
