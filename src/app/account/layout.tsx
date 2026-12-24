import type { ReactNode } from "react";
import { AccountShell } from "./account-shell";

export const instant = false;

export default function AccountLayout({ children }: { children: ReactNode }) {
  return <AccountShell>{children}</AccountShell>;
}
