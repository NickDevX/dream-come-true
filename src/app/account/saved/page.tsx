import { DreamCard } from "@/components/dreams/DreamCard";
import { SavedList } from "@/components/dreams/SavedList";
import { dreams } from "@/lib/dreams";

export const metadata = { title: "Збережені | Dream Come True" };

export default function SavedPage() {
  return (
    <section className="w-full">
      <h1 className="text-h2 sm:text-h1">Збережені</h1>
      <p className="my-6 w-fit rounded-xl border border-honey bg-honey/15 px-4 py-2 font-semibold text-pine text-sm">
        Список зберігається лише в цьому браузері. Синхронізація з акаунтом поки
        недоступна.
      </p>
      <div className="rounded-[30px] bg-white p-4 sm:p-8">
        <SavedList
          cards={dreams.map((dream) => ({
            id: dream.id,
            card: <DreamCard dream={dream} />,
          }))}
        />
      </div>
    </section>
  );
}
