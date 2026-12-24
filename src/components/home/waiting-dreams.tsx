import Link from "next/link";
import { DreamGrid } from "@/components/dreams/DreamCard";
import { Button } from "@/components/ui/button";
import { routes } from "@/lib/routes";

export default function WaitingDreams() {
  return (
    <section id="dreams" className="section-y bg-white">
      <div className="page-container">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 className="tracking-[-0.04em] sm:text-h1">Мрії, що чекають</h2>
          <Button
            variant="outline"
            nativeButton={false}
            render={<Link href={routes.catalog}>Усі мрії →</Link>}
          />
        </div>

        <DreamGrid featured />
      </div>
    </section>
  );
}
