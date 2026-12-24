import Link from "next/link";
import { Button } from "@/components/ui/button";
import { routes } from "@/lib/routes";

const steps = [
  [
    "Оберіть історію",
    "Знайдіть мрію за категорією, сумою або способом допомоги.",
    "bg-pine text-white",
  ],
  [
    "Залиште пошту",
    "Ми надішлемо ваше особисте посилання. Реєстрація за бажанням.",
    "bg-honey",
  ],
  [
    "Здійсніть мрію",
    "Надішліть подарунок або зробіть внесок у банку отримувача.",
    "bg-berry text-white",
  ],
];

export default function HowItWorks() {
  return (
    <section id="how-it-works" className="section-y">
      <div className="page-container">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 className="tracking-[-0.04em] sm:text-h1">Як це працює</h2>
          <Button
            variant="outline"
            nativeButton={false}
            render={<Link href={routes.howItWorks}>Докладніше →</Link>}
          />
        </div>
        <ol className="mt-11 grid gap-4 md:grid-cols-3">
          {steps.map(([title, text, color], i) => (
            <li
              key={title}
              className={[
                color,
                "min-h-[250px] rounded-[30px] px-7 py-[22px]",
              ].join(" ")}
            >
              <span className="text-script">0{i + 1}</span>
              <h3 className="mt-7">{title}</h3>
              <p className="mt-5 leading-[1.4]">{text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
