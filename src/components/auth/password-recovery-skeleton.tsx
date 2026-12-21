import { AuthLayout } from "./auth-layout";

function FieldPlaceholder() {
  return (
    <div className="grid gap-2.5">
      <div className="h-[22px] w-40 max-w-full rounded-lg bg-pine/10" />
      <div className="h-[54px] rounded-[14px] bg-pine/10" />
    </div>
  );
}

export default function PasswordRecoverySkeleton({
  reset = false,
}: {
  reset?: boolean;
}) {
  return (
    <AuthLayout recovery>
      <output className="sr-only">
        Завантажуємо форму відновлення пароля…
      </output>
      <div aria-hidden="true" className="motion-safe:animate-pulse">
        <div
          className={`h-11 max-w-full rounded-xl bg-pine/10 ${reset ? "w-56" : "w-80"}`}
        />
        <div className="mt-[22px] grid h-[50px] content-center gap-2">
          <div className="h-4 w-full rounded-lg bg-pine/10" />
          <div className="h-4 w-2/3 rounded-lg bg-pine/10" />
        </div>
        <div className="mt-[34px] grid gap-[18px]">
          <FieldPlaceholder />
          {reset && <FieldPlaceholder />}
          <div className="h-[54px] rounded-full bg-berry/15" />
        </div>
        <div className="mt-[26px] h-[22px] w-44 rounded-lg bg-pine/10" />
      </div>
    </AuthLayout>
  );
}
