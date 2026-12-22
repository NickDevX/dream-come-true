import type { ReactNode } from "react";
import { StaticNotice } from "@/components/StaticNotice";

type AccountPreviewProps = {
  title: string;
  description: string;
  children: ReactNode;
  isStatic?: boolean;
};

export function AccountPreview({
  title,
  description,
  children,
  isStatic = true,
}: AccountPreviewProps) {
  return (
    <section className="min-w-0">
      <h1 className="text-h2 tracking-tight sm:text-h1">{title}</h1>
      <div className="mt-8 flex flex-col rounded-[30px] bg-white p-5 sm:mt-14 sm:min-h-[472px] sm:p-10">
        <p className="text-berry text-script">Dream Come True</p>
        <p className="mt-8 max-w-2xl text-pretty font-bold text-xl leading-[1.45] sm:mt-14 sm:text-[22px]">
          {description}
        </p>
        {isStatic && (
          <div className="mt-6">
            <StaticNotice />
          </div>
        )}
        <div className="mt-auto flex flex-col gap-4 pt-10 sm:flex-row sm:flex-wrap sm:items-center">
          {children}
        </div>
      </div>
    </section>
  );
}
