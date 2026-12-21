import Link from "next/link";
import { AccountPreview } from "@/components/account/AccountPreview";
import { Button } from "@/components/ui/button";
import { routes } from "@/lib/routes";

export const metadata = { title: "Підтвердьте особу | Dream Come True" };

export default function VerifyIdentityPage() {
  return (
    <AccountPreview
      title="Підтвердьте особу"
      description="Оберіть доступний спосіб і підтвердьте передачу даних у застосунку. Для дитини перевірку проходить законний представник."
    >
      <Button
        type="button"
        disabled
        className="h-[46px] px-8 py-0 disabled:opacity-80"
      >
        Через Дію
      </Button>
      <Button
        type="button"
        variant="outline"
        disabled
        className="h-[46px] px-8 py-0 disabled:opacity-80"
      >
        Через BankID НБУ
      </Button>
      <Link href={routes.identityPending} className="text-label underline">
        Приклад стану перевірки
      </Link>
    </AccountPreview>
  );
}
