import { existsSync } from "node:fs";
import { Guitar, Palette, Radio } from "lucide-react";
import Image from "next/image";

export function Photo({
  name,
  style,
  loading,
  fetchPriority,
}: {
  name: string;
  style: string;
  loading?: "lazy" | "eager";
  fetchPriority?: "high" | "low";
}) {
  const Placeholder = new Map([
    ["paint", Palette],
    ["radio", Radio],
    ["guitar", Guitar],
  ]).get(name);
  const path = `/${name}.webp`;
  const src = existsSync(`public${path}`) ? path : null;

  return (
    <div className={["relative overflow-hidden bg-honey/20", style].join(" ")}>
      {!src && Placeholder && (
        <Placeholder
          aria-hidden="true"
          className="absolute inset-0 m-auto size-1/3 text-pine/60"
          strokeWidth={1.2}
        />
      )}
      {src && (
        <Image
          fill
          sizes="(max-width: 767px) 90vw, 420px"
          className="object-cover"
          loading={loading}
          fetchPriority={fetchPriority}
          src={src}
          alt={`The portrait of ${name}`}
        />
      )}
    </div>
  );
}
