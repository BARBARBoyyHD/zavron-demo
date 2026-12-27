import type { IconType } from "react-icons";

export function StatCard({
  label,
  value,
  hint,
  icon: Icon,
}: {
  label: string;
  value: string | number;
  hint?: string;
  icon: IconType;
}) {
  return (
    <div className="rounded-2xl border border-outline bg-white p-5">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-medium text-muted-text">{label}</p>
        <span className="flex size-9 items-center justify-center rounded-full bg-secondary text-primary">
          <Icon className="size-4" aria-hidden />
        </span>
      </div>
      <p className="mt-3 font-heading text-3xl leading-none font-semibold">{value}</p>
      {hint ? <p className="mt-2 text-xs text-muted-text">{hint}</p> : null}
    </div>
  );
}
