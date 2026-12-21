import type { Metadata } from "next";
import { AuthLayout } from "@/components/auth/auth-layout";
import SignupForm from "./signup-form";

export const metadata: Metadata = {
  title: "Створіть акаунт | Dream Come True",
  description:
    "Зареєструйтеся, щоб допомагати іншим і ділитися власними мріями.",
};

export default function SignUpPage() {
  return (
    <AuthLayout titleId="signup-title">
      <SignupForm />
    </AuthLayout>
  );
}
