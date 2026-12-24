import Link from "next/link";
import { routes } from "@/lib/routes";

export default function Footer() {
  return (
    <footer className="mt-auto bg-pine text-ivory text-label">
      <div className="page-container flex min-h-[172px] flex-wrap items-center justify-between gap-6 py-10">
        <Link className="text-script md:mr-auto" href={routes.home}>
          Dream Come True
        </Link>

        <nav className="flex w-full flex-wrap justify-between gap-6 lg:w-[67%]">
          <Link className="hover:underline" href={routes.howItWorks}>
            Як це працює
          </Link>
          <Link className="hover:underline" href={routes.faq}>
            FAQ
          </Link>
          <Link className="hover:underline" href={routes.terms}>
            Умови використання
          </Link>
          <Link className="hover:underline" href={routes.privacy}>
            Конфіденційність
          </Link>
        </nav>
      </div>
    </footer>
  );
}
