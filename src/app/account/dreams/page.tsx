import { Suspense } from "react";
import { MyDreams } from "@/components/account/MyDreams";

export const metadata = { title: "Мої мрії | Dream Come True" };

export default function MyDreamsPage() {
  return (
    <Suspense fallback={<output>Завантажуємо мрії…</output>}>
      <MyDreams />
    </Suspense>
  );
}
