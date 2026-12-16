import { Input as InputPrimitive } from "@base-ui/react/input";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

export function Input({ className, type, ...props }: ComponentProps<"input">) {
  return (
    <InputPrimitive
      data-slot="input"
      type={type}
      className={cn(
        "h-[54px] w-full min-w-0 rounded-[14px] border border-pine bg-transparent px-4 font-bold text-pine outline-none transition-shadow placeholder:text-pine/65 focus:ring-2 focus:ring-honey disabled:opacity-50 aria-invalid:border-berry",
        className,
      )}
      {...props}
    />
  );
}
