"use client";

import { Eye, EyeClosed } from "lucide-react";
import { type ComponentProps, useState } from "react";
import { cn } from "@/lib/utils";
import { Input } from "./input";

export function PasswordInput({
  className,
  id,
  ...props
}: Omit<ComponentProps<"input">, "type">) {
  const [visible, setVisible] = useState(false);
  const Icon = visible ? Eye : EyeClosed;

  return (
    <div className="relative">
      <Input
        {...props}
        id={id}
        type={visible ? "text" : "password"}
        spellCheck={false}
        autoCapitalize="none"
        className={cn(className, "pr-14")}
      />
      <button
        type="button"
        aria-label={visible ? "Приховати пароль" : "Показати пароль"}
        aria-controls={id}
        disabled={props.disabled}
        onClick={() => setVisible(!visible)}
        className="absolute inset-y-0 right-2 my-auto grid size-11 place-items-center rounded-full hover:bg-ivory focus-visible:ring-2 focus-visible:ring-honey"
      >
        <Icon size={20} aria-hidden="true" />
      </button>
    </div>
  );
}
