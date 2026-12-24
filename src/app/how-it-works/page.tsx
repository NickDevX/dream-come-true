import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { routes } from "@/lib/routes";

export const metadata = { title: "Як це працює | Dream Come True" };

export default function HowItWorksPage() {
  return (
    <main className="page-container section-y text-pine">
      <article className="mx-auto max-w-[960px]">
        <p className="text-berry text-script">Dream Come True</p>
        <h1 className="mt-4 text-h2 tracking-tight sm:text-h1">Як це працює</h1>
        <p className="mt-6 text-body">
          Коротка покрокова інструкція для тих, хто хоче здійснити чиюсь мрію, і
          для тих, хто хоче поділитися власною історією.
        </p>

        <div className="my-12 space-y-8 rounded-[30px] bg-white p-6 leading-relaxed sm:p-10 [&_a]:font-bold [&_a]:underline [&_h2]:mb-3 [&_h2]:text-h3 [&_ul]:mt-3 [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-6">
          <section>
            <h2>1. Здійснити мрію</h2>
            <p>
              Відкрийте <Link href={routes.catalog}>каталог мрій</Link> та
              оберіть історію за категорією, назвою або бюджетом.
            </p>
            <ul>
              <li>
                натисніть «До мрії», щоб прочитати повну історію й дізнатися,
                яка саме допомога потрібна;
              </li>
              <li>
                натисніть сердечко на картці, щоб додати історію до{" "}
                <Link href={routes.saved}>«Збережених»</Link> і повернутися до
                неї пізніше.
              </li>
            </ul>
          </section>

          <section>
            <h2>2. Переказ або подарунок</h2>
            <ul>
              <li>
                <strong>Банка Monobank:</strong> перевірте, скільки залишилося
                зібрати, і натисніть «Перейти до банки». Оберіть зручну суму й
                підтвердьте переказ у банку — прогрес оновиться після
                синхронізації.
              </li>
              <li>
                <strong>Подарунок із магазину:</strong> відкрийте посилання на
                товар, звірте характеристики з описом мрії та узгодьте доставку
                на відділення Нової пошти перед покупкою.
              </li>
            </ul>
          </section>

          <section>
            <h2>3. Розповісти про свою мрію</h2>
            <ul>
              <li>
                увійдіть або <Link href={routes.signup}>створіть акаунт</Link>
                {";"}
              </li>
              <li>
                заповніть <Link href={routes.profile}>профіль</Link> і виберіть
                відділення Нової пошти — домашню адресу вказувати не потрібно;
              </li>
              <li>
                натисніть <Link href={routes.submitDream}>«Подати мрію»</Link>,
                додайте назву, історію, фото, спосіб допомоги та посилання на
                товар або банку;
              </li>
              <li>
                переконайтеся, що в описі й на фото немає особистих контактів чи
                документів, та опублікуйте мрію або збережіть чернетку в розділі{" "}
                <Link href={routes.myDreams}>«Мої мрії»</Link>.
              </li>
            </ul>
          </section>
        </div>

        <div className="flex flex-wrap items-center gap-6">
          <Link
            href={routes.catalog}
            className={buttonVariants({ variant: "secondary" })}
          >
            Переглянути мрії →
          </Link>
          <Link className="font-bold underline" href={routes.faq}>
            Часті запитання
          </Link>
        </div>
      </article>
    </main>
  );
}
