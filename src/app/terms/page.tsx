import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { routes } from "@/lib/routes";

export const metadata = {
  title: "Умови використання | Dream Come True",
};

export default function TermsPage() {
  return (
    <main className="page-container section-y text-pine">
      <article className="mx-auto max-w-[960px]">
        <p className="text-berry text-script">Dream Come True</p>
        <h1 className="mt-4 text-h2 tracking-tight sm:text-h1">
          Умови використання
        </h1>
        <p className="mt-6 text-body">
          Dream Come True допомагає людям, які потребують підтримки, розповісти
          про свою мрію, а благодійникам — обрати історію та допомогти напряму й
          прозоро.
        </p>

        <div className="my-12 space-y-8 rounded-[30px] bg-white p-6 leading-relaxed sm:p-10 [&_a]:font-bold [&_a]:underline [&_h2]:mb-3 [&_h2]:text-h3 [&_ul]:mt-3 [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-6">
          <section>
            <h2>1. Роль платформи</h2>
            <p>
              Платформа є інформаційним майданчиком, що знайомить отримувачів
              допомоги та благодійників. Dream Come True не виступає фінансовим
              посередником, продавцем чи службою доставки: перекази відбуваються
              за зовнішніми посиланнями на банку отримувача, а купівлю й
              відправлення подарунків учасники організовують самостійно.
            </p>
          </section>

          <section>
            <h2>2. Хто може подати мрію</h2>
            <ul>
              <li>внутрішньо переміщені особи (ВПО);</li>
              <li>люди поважного віку;</li>
              <li>діти — виключно через батьків або законного представника.</li>
            </ul>
            <p className="mt-3">
              Для публікації необхідно заповнити обов’язкові поля в{" "}
              <Link href={routes.profile}>профілі</Link> та вказати актуальне
              відділення Нової пошти. Протягом календарного місяця можна
              опублікувати до трьох нових мрій (чернетки та редагування вже
              створених заявок ліміт не використовують).
            </p>
          </section>

          <section>
            <h2>3. Вимоги до змісту заявок</h2>
            <ul>
              <li>
                описуйте реальні потреби та додавайте достовірні посилання на
                товар або офіційну банку Monobank;
              </li>
              <li>
                не розміщуйте в публічному описі чи на фото номери телефонів,
                домашні адреси, паспорти, свідоцтва або реквізити карток;
              </li>
              <li>
                заборонено публікувати запити на товари чи послуги, обіг яких
                обмежений або заборонений законодавством України.
              </li>
            </ul>
          </section>

          <section>
            <h2>4. Здійснення допомоги</h2>
            <p>
              Благодійник самостійно обирає мрію в{" "}
              <Link href={routes.catalog}>каталозі</Link>, перевіряє опис та
              суму й допомагає одним із двох способів: робить добровільний
              внесок на банку Monobank отримувача або купує обраний подарунок
              для відправлення на відділення Нової пошти.
            </p>
          </section>

          <section>
            <h2>5. Модерація та безпека</h2>
            <p>
              Команда платформи має право перевіряти профілі й мрії, просити
              уточнити опис або приховувати публікації, які містять відкриті
              персональні контакти, недостовірні відомості чи порушують ці
              правила. Детальніше про обробку персональних даних читайте в{" "}
              <Link href={routes.privacy}>Політиці конфіденційності</Link>.
            </p>
          </section>
        </div>

        <div className="flex flex-wrap items-center gap-6">
          <Link
            href={routes.catalog}
            className={buttonVariants({ variant: "secondary" })}
          >
            Переглянути мрії →
          </Link>
          <Link className="font-bold underline" href={routes.privacy}>
            Політика конфіденційності
          </Link>
        </div>
      </article>
    </main>
  );
}
