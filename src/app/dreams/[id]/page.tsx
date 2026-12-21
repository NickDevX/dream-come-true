import Link from "next/link";
import { notFound } from "next/navigation";
import { SaveDream } from "@/components/dreams/SaveDream";
import { Photo } from "@/components/home/photo";
import { StaticNotice } from "@/components/StaticNotice";
import { dreams } from "@/lib/dreams";
import { routes } from "@/lib/routes";

export function generateStaticParams() {
  return dreams.map(({ id }) => ({ id }));
}
export default async function DreamPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const dream = dreams.find((d) => d.id === id);
  if (!dream) notFound();
  return (
    <main className="w-full px-4 py-10 sm:px-8 xl:px-20">
      <Link href={routes.catalog} className="font-bold hover:underline">
        ← Усі мрії
      </Link>
      <article className="mt-8 grid items-center gap-8 rounded-[32px] bg-white p-5 sm:p-10 lg:grid-cols-2">
        <Photo name={id} style="aspect-[4/3] rounded-3xl" />
        <div className="grid justify-items-start gap-6">
          <p className="text-berry text-label">{dream.person}</p>
          <h1 className="text-h2 sm:text-h1">{dream.title}</h1>
          <p>{dream.text}</p>
          <strong className="text-h3">
            {dream.price} · {dream.badge}
          </strong>
          <SaveDream dream={dream} />
          <StaticNotice />
        </div>
      </article>
    </main>
  );
}
