import { type Dream, money } from "@/lib/dreams";

const syncTime = new Intl.DateTimeFormat("uk-UA", {
  timeZone: "Europe/Kyiv",
  dateStyle: "short",
  timeStyle: "short",
});

export function FundraisingProgress({
  jar,
  compact = false,
}: {
  jar: NonNullable<Dream["fundraising"]>;
  compact?: boolean;
}) {
  const percent = Number(jar.progress_percentage);
  return (
    <div className="grid w-full gap-2 text-label">
      <div className="flex flex-wrap items-baseline justify-between gap-x-3">
        <span>
          Зібрано <strong>{money(jar.total_collected)}</strong> із{" "}
          {money(jar.goal)}
        </span>
        <strong>{percent.toLocaleString("uk-UA")}%</strong>
      </div>
      <progress
        aria-label="Прогрес збору"
        className="h-2.5 w-full overflow-hidden rounded-full bg-ivory accent-berry [&::-moz-progress-bar]:bg-berry [&::-webkit-progress-bar]:bg-ivory [&::-webkit-progress-value]:rounded-full [&::-webkit-progress-value]:bg-berry"
        max={100}
        value={percent}
      />
      <p className="text-caption">
        {jar.is_completed
          ? "Мрію профінансовано"
          : jar.is_closed
            ? "Банку закрито до досягнення цілі"
            : `Залишилося зібрати ${money(jar.remaining_amount)}`}
      </p>
      {!compact && jar.last_synced_at && (
        <p className="text-caption text-pine/75">
          Оновлено{" "}
          <time dateTime={jar.last_synced_at}>
            {syncTime.format(new Date(jar.last_synced_at))}
          </time>{" "}
          (Київ)
        </p>
      )}
    </div>
  );
}
