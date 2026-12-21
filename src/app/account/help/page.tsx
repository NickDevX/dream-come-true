import Link from "next/link";
import { AccountPreview } from "@/components/account/AccountPreview";
import { buttonVariants } from "@/components/ui/button";
import { routes } from "@/lib/routes";

export const metadata = { title: "Моя допомога | Dream Come True" };

export default function MyHelpPage() {
  return (
    <AccountPreview
      title="Моя допомога"
      description="Тут з’являться мрії, які ви допомагаєте здійснити. Оберіть історію, щоб дізнатися, який подарунок потрібен людині."
    >
      <Link href={routes.dreams} className={buttonVariants()}>
        Обрати мрію
      </Link>
      <Link
        href={routes.howItWorks}
        className={buttonVariants({ variant: "outline" })}
      >
        Як це працює
      </Link>
    </AccountPreview>
  );
}
