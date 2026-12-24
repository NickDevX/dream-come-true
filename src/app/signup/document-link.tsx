import Link from "next/link";
import { routes } from "@/lib/routes";

export function DocumentLink({
  name,
  children,
}: {
  name: "terms" | "privacy";
  children: string;
}) {
  return (
    <Link
      href={routes[name]}
      target="_blank"
      rel="noopener noreferrer"
      className="font-bold underline underline-offset-4 hover:text-berry"
    >
      {children}
    </Link>
  );
}
