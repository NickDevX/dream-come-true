import Link from "next/link";
import { DocumentLink } from "@/app/signup/document-link";
import { routes } from "@/lib/routes";
export default function Footer() {
  return (
    <footer className="mt-auto flex min-h-[172px] flex-wrap items-center justify-between gap-6 bg-pine px-4 py-10 text-ivory text-label sm:px-8 xl:px-20 [&_nav>button]:text-ivory [&_nav>button]:no-underline">
      <Link className="text-script md:mr-auto" href={routes.home}>
        Dream Come True
      </Link>

      <nav className="flex w-full flex-wrap justify-between gap-6 lg:w-[67%]">
        <Link href={routes.howItWorks}>Як це працює</Link>
        <Link href={routes.faq}>FAQ</Link>
        <DocumentLink name="terms">Умови використання</DocumentLink>
        <DocumentLink name="privacy">Конфіденційність</DocumentLink>
      </nav>
    </footer>
  );
}
