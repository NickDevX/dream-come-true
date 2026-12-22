import { SavedList } from "@/components/dreams/SavedList";
export const metadata = { title: "Збережені | Dream Come True" };
export default function SavedPage() {
  return (
    <section className="w-full">
      <h1 className="text-h2 sm:text-h1">Збережені</h1>
      <div className="mt-6 rounded-[30px] bg-white p-4 sm:p-8">
        <SavedList />
      </div>
    </section>
  );
}
