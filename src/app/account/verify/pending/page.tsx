import Link from "next/link";
import { AccountPreview } from "@/components/account/AccountPreview";
import { buttonVariants } from "@/components/ui/button";
import { routes } from "@/lib/routes";

export default function PendingVerification() {
  return (
    <AccountPreview
      title="Дані на перевірці"
      description="Сповістимо про результат. Поки триває перевірка, ви можете переглядати мрії інших людей."
    >
      <Link href={routes.dreams} className={buttonVariants()}>
        Переглянути мрії
      </Link>
      <Link
        href={routes.myDreams}
        className={buttonVariants({ variant: "outline" })}
      >
        Мої мрії
      </Link>
    </AccountPreview>
  );
}
