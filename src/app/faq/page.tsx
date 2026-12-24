import Link from "next/link";
import { FaqList } from "@/components/home/faq";
import { buttonVariants } from "@/components/ui/button";
import { routes } from "@/lib/routes";

export const metadata = { title: "Часті запитання | Dream Come True" };

export default function FaqPage() {
  return (
    <main className="page-container section-y text-pine">
      <h1 className="text-h2 tracking-tight sm:text-h1">Часті запитання</h1>
      <FaqList full />
      <Link
        href={routes.howItWorks}
        className={buttonVariants({ variant: "secondary", className: "mt-10" })}
      >
        Як це працює →
      </Link>
    </main>
  );
}
