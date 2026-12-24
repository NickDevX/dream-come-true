import { Suspense } from "react";
import { MyHelp } from "@/components/account/MyHelp";

export const metadata = { title: "Моя допомога | Dream Come True" };

export default function MyHelpPage() {
  return (
    <Suspense
      fallback={
        <output className="block">Завантажуємо історію допомоги…</output>
      }
    >
      <MyHelp />
    </Suspense>
  );
}
