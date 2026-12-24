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

const additionalQuestions = [
  [
    "Де вказати відділення для доставки?",
    "У профілі оберіть населений пункт і відділення Нової пошти зі списку. Збережіть зміни. Домашню адресу вказувати не потрібно.",
  ],
  [
    "Як дізнатися, скільки ще потрібно зібрати?",
    "На картці збору видно зібрану суму, ціль і залишок. Після переказу зачекайте на оновлення даних банки.",
  ],
  [
    "Де знайти збережені мрії?",
    "Увійдіть у свій акаунт і відкрийте «Збережені». Щоб прибрати мрію зі списку, натисніть сердечко ще раз.",
  ],
  [
    "Як повернутися до чернетки?",
    "У розділі «Мої мрії» знайдіть картку зі статусом «Чернетка» й натисніть «Продовжити». Заповніть решту полів і перевірте дані перед публікацією.",
  ],
  [
    "Чи є обмеження на кількість мрій?",
    "Протягом місяця можна опублікувати до трьох нових мрій. Чернетки та редагування вже поданих мрій не враховуються.",
  ],
];

export function FaqList({ full = false }: { full?: boolean }) {
  const items = full ? [...questions, ...additionalQuestions] : questions;
  return (
    <div className="mt-6 mb-0 space-y-3.5 xl:mt-10">
      {items.map(([q, a], i) => (
        <details
          key={q}
          name={full ? "full-faq" : "home-faq"}
          open={i === 0}
          className="group rounded-[18px] bg-white"
        >
          <summary className="flex min-h-[78px] cursor-pointer items-center justify-between gap-4 px-6 py-4 sm:pr-12 [&::-webkit-details-marker]:hidden">
            {q}
            <span aria-hidden="true" className="text-h3 group-open:hidden">
              +
            </span>
            <span
              aria-hidden="true"
              className="hidden text-h3 group-open:block"
            >
              −
            </span>
          </summary>
          <div className="overflow-hidden">
            <p className="px-6 pb-6">{a}</p>
          </div>
        </details>
      ))}
    </div>
  );
}

export default function Faq() {
  return (
    <section id="faq" className="section-y">
      <div className="page-container space-y-3.5">
        <h2 className="mb-0 sm:text-h1">Маєте запитання?</h2>
        <FaqList />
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
