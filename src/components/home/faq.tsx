import Link from "next/link";
import { Button } from "@/components/ui/button";
import { routes } from "@/lib/routes";

const questions = [
  [
    "Чи потрібен акаунт, щоб здійснити мрію?",
    "Достатньо електронної пошти. На неї надійде особисте посилання, щоб керувати допомогою.",
  ],
  [
    "Хто може подати мрію?",
    "Люди поважного віку, ВПО та діти через законного представника. Заповніть профіль і пройдіть перевірку.",
  ],
  [
    "Як перевіряють мрії?",
    "Модератор окремо перевіряє заявника й кожну мрію. Зміни після публікації також проходять перевірку.",
  ],
  [
    "Чи приймає платформа кошти?",
    "Переказ відбувається через банку отримувача. Подарунок ви купуєте в магазині та надсилаєте самостійно.",
  ],
];

export default function Faq() {
  return (
    <section id="faq" className="py-[80px]">
      <div className="page-container space-y-3.5">
        <h2 className="mb-0 sm:text-h1">Маєте запитання?</h2>
        <div className="mt-6 mb-0 space-y-3.5 xl:mt-10">
          {questions.map(([q, a], i) => (
            <details
              key={q}
              name="faq"
              open={i === 0}
              className="group rounded-[18px] bg-white"
            >
              <summary className="flex min-h-[78px] cursor-pointer items-center justify-between gap-4 px-6 py-4 sm:pr-12 [&::-webkit-details-marker]:hidden">
                {q}
                <span className="text-h3 group-open:hidden">+</span>
                <span className="hidden text-h3 group-open:block">−</span>
              </summary>
              <div className="overflow-hidden">
                <p className="px-6 pb-6">{a}</p>
              </div>
            </details>
          ))}
        </div>
        <Button
          variant="outline"
          className="mt-6 xl:mt-10"
          nativeButton={false}
          render={<Link href={routes.faq}>Усі запитання →</Link>}
        />
      </div>
    </section>
  );
}
