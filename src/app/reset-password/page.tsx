"use client";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import PasswordRecovery from "@/components/auth/password-recovery";
import PasswordRecoverySkeleton from "@/components/auth/password-recovery-skeleton";

function ResetForm() {
  const params = useSearchParams();
  const uid = params.get("uid") ?? "";
  const token = params.get("token") ?? "";
  return <PasswordRecovery key={`${uid}:${token}`} link={{ uid, token }} />;
}
export default function ResetPassword() {
  return (
    <Suspense fallback={<PasswordRecoverySkeleton reset />}>
      <ResetForm />
    </Suspense>
  );
}
