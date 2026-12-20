import { existsSync } from "node:fs";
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
  const path = `/${name}.webp`;
  const src = existsSync(`public${path}`) ? path : null;

  return (
    <div className={["relative overflow-hidden bg-honey/20", style].join(" ")}>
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
