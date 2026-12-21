import type { Metadata } from "next";
import { AuthLayout } from "@/components/auth/auth-layout";
import SigninForm from "./signin-form";

export const metadata: Metadata = {
  title: "Вхід | Dream Come True",
  description: "Увійдіть, щоб допомагати іншим і ділитися власними мріями.",
};

export default function SignInPage() {
  return (
    <AuthLayout titleId="signin-title">
      <SigninForm />
    </AuthLayout>
  );
}
